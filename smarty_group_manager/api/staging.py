from __future__ import annotations

import json
import frappe
from frappe import _
from frappe.utils import now_datetime


def _parse_json_arg(value):
    if isinstance(value, str):
        return json.loads(value)
    return value


def _assert_permissions(ptype: str = "read"):
    if frappe.session.user == "Guest":
        frappe.throw(_("Authentication required."), frappe.PermissionError)
    frappe.has_permission("Group Import Batch", ptype=ptype, throw=True)
    frappe.has_permission("Staged Group Member", ptype=ptype, throw=True)


def _classify_row(row: dict, existing_by_e164: dict[str, list[dict]]) -> dict:
    phone_state = row.get("phoneState") or "missing"
    e164 = (row.get("e164") or "").strip()
    issues = row.get("issues") or []
    included = bool(row.get("included", True))

    if not included:
        return {"action": "Skip", "reason": "Excluded by operator"}

    if phone_state in ("invalid", "needs_region"):
        return {"action": "Invalid", "reason": f"Phone state: {phone_state}"}

    if "PHONE_CONFLICT" in issues:
        return {"action": "Conflict", "reason": "Conflicting phone identities in batch"}

    if not e164:
        return {"action": "Skip", "reason": "Name-only entry (no E.164 phone)"}

    matches = existing_by_e164.get(e164, [])
    if len(matches) == 1:
        return {
            "action": "Link existing",
            "existingMemberName": matches[0]["name"],
            "reason": "Exact E.164 match in staged records",
        }
    if len(matches) > 1:
        return {
            "action": "Skip",
            "reason": "Ambiguous multiple matches for E.164; defaulted to Skip",
        }

    return {"action": "Create", "reason": "New exact E.164 record"}


def _log_audit(
    batch: str,
    action: str,
    details: str,
    staged_member: str | None = None,
    target_doctype: str | None = None,
    target_name: str | None = None,
):
    doc = frappe.get_doc(
        {
            "doctype": "Import Audit Log",
            "batch": batch,
            "staged_member": staged_member,
            "action": action,
            "operator_user": frappe.session.user,
            "logged_at": now_datetime(),
            "target_doctype": target_doctype,
            "target_name": target_name,
            "details": details,
        }
    )
    doc.insert()


@frappe.whitelist()
def preview_staging_batch(batch_payload, rows):
    """
    Dry-run staging preview against existing records in the current site.
    Resolves exact E.164 matches only, defaults ambiguous matches to Skip,
    and returns action counts without writing records.
    """
    _assert_permissions("read")
    _ = _parse_json_arg(batch_payload)
    parsed_rows = _parse_json_arg(rows) or []

    e164_values = sorted(
        {str(r.get("e164")).strip() for r in parsed_rows if r.get("e164")}
    )

    existing_by_e164: dict[str, list[dict]] = {}
    if e164_values:
        existing = frappe.get_all(
            "Staged Group Member",
            filters={"e164": ["in", e164_values]},
            fields=["name", "e164", "display_name", "outreach_permission"],
        )
        for item in existing:
            existing_by_e164.setdefault(item["e164"], []).append(item)

    counts = {
        "Create": 0,
        "Link existing": 0,
        "Conflict": 0,
        "Invalid": 0,
        "Skip": 0,
    }
    preview_rows = []

    for row in parsed_rows:
        outcome = _classify_row(row, existing_by_e164)
        counts[outcome["action"]] += 1
        preview_rows.append(
            {
                "rowId": row.get("rowId"),
                "position": row.get("position"),
                "displayName": row.get("displayName"),
                "phoneShown": row.get("phoneShown"),
                "e164": row.get("e164"),
                "role": row.get("role", "unknown"),
                "self": bool(row.get("self", False)),
                "action": outcome["action"],
                "existingMemberName": outcome.get("existingMemberName"),
                "reason": outcome.get("reason"),
            }
        )

    return {"counts": counts, "rows": preview_rows}


@frappe.whitelist()
def stage_reviewed_batch(batch_payload, rows):
    """
    Persists a reviewed batch and its Staged Group Member rows for manual approval.
    Enforces idempotent (site, batch_id, row_id) keys and preserves outreach_permission='Unknown'.
    """
    _assert_permissions("create")
    meta = _parse_json_arg(batch_payload) or {}
    parsed_rows = _parse_json_arg(rows) or []

    if not meta.get("authorisedConfirmed"):
        frappe.throw(_("Authorised use confirmation is required before staging."))

    batch_id = str(meta.get("batchId") or "").strip()
    if not batch_id:
        frappe.throw(_("batchId is required."))

    if frappe.db.exists("Group Import Batch", batch_id):
        frappe.throw(_("Batch {0} already exists.").format(batch_id))

    preview = preview_staging_batch(meta, parsed_rows)
    preview_map = {r["rowId"]: r for r in preview["rows"]}

    batch_doc = frappe.get_doc(
        {
            "doctype": "Group Import Batch",
            "batch_id": batch_id,
            "group_label": meta.get("groupLabel") or "Unnamed Group",
            "purpose": meta.get("purpose") or "Authorised Directory Review",
            "source_type": meta.get("sourceType") or "csv",
            "coverage_state": meta.get("coverageState") or "UNKNOWN",
            "status": "Staged",
            "expected_total": meta.get("expectedTotal"),
            "observed_count": meta.get("observedCount") or len(parsed_rows),
            "distinct_valid_numbers": meta.get("distinctValidNumbers") or 0,
            "missing_phone_count": meta.get("missingPhoneCount") or 0,
            "invalid_phone_count": meta.get("invalidPhoneCount") or 0,
            "unresolved_conflict_count": preview["counts"]["Conflict"],
            "extracted_at": meta.get("extractedAt") or "",
            "adapter_version": meta.get("adapterVersion") or "1.0.0",
            "authorised_confirmed": 1,
            "notes": meta.get("notes") or "",
        }
    )
    batch_doc.insert()

    site_prefix = frappe.local.site or "default"
    inserted = 0

    for row in parsed_rows:
        row_id = str(row.get("rowId") or "")
        if not row_id:
            continue
        idempotency_key = f"{site_prefix}:{batch_id}:{row_id}"
        if frappe.db.exists("Staged Group Member", {"idempotency_key": idempotency_key}):
            continue

        decision = preview_map.get(row_id, {"action": "Skip", "reason": "Unmapped row"})
        member_doc = frappe.get_doc(
            {
                "doctype": "Staged Group Member",
                "batch": batch_doc.name,
                "row_id": row_id,
                "idempotency_key": idempotency_key,
                "position": row.get("position"),
                "display_name": row.get("displayName"),
                "phone_shown": row.get("phoneShown"),
                "e164": row.get("e164"),
                "phone_state": row.get("phoneState") or "missing",
                "role": row.get("role") or "unknown",
                "is_self": 1 if row.get("self") else 0,
                "saved_status": row.get("saved") or "unknown",
                "outreach_permission": "Unknown",
                "proposed_action": decision["action"],
                "staging_status": "Pending Approval",
                "issue_flags": ", ".join(row.get("issues") or []),
            }
        )
        member_doc.insert()
        inserted += 1

    _log_audit(
        batch=batch_doc.name,
        action="Stage",
        details=f"Staged {inserted} rows. Counts: {json.dumps(preview['counts'])}",
    )

    return {
        "batchName": batch_doc.name,
        "insertedRows": inserted,
        "counts": preview["counts"],
    }


@frappe.whitelist()
def approve_and_process_batch(batch_name: str):
    """
    Requires explicit operator approval to mark eligible Create / Link existing rows as Processed.
    Never overwrites existing verified records and skips Conflict / Invalid / Skip / Opted Out rows.
    """
    _assert_permissions("write")
    batch_doc = frappe.get_doc("Group Import Batch", batch_name)
    batch_doc.status = "Approved"
    batch_doc.save()

    rows = frappe.get_all(
        "Staged Group Member",
        filters={"batch": batch_name},
        fields=["name", "row_id", "proposed_action", "staging_status", "outreach_permission"],
    )

    outcomes = []
    has_failures = False

    for item in rows:
        if item["staging_status"] == "Processed":
            continue

        if item["outreach_permission"] == "Opted Out" or item["proposed_action"] in (
            "Conflict",
            "Invalid",
            "Skip",
        ):
            frappe.db.set_value("Staged Group Member", item["name"], "staging_status", "Skipped")
            outcomes.append({"rowId": item["row_id"], "status": "Skipped", "recordName": item["name"]})
            continue

        try:
            frappe.db.set_value(
                "Staged Group Member",
                item["name"],
                {
                    "staging_status": "Processed",
                    "linked_record_doctype": "Staged Group Member",
                    "linked_record_name": item["name"],
                },
            )
            _log_audit(
                batch=batch_name,
                staged_member=item["name"],
                action="Approve",
                target_doctype="Staged Group Member",
                target_name=item["name"],
                details=f"Processed action: {item['proposed_action']}",
            )
            outcomes.append({"rowId": item["row_id"], "status": "Processed", "recordName": item["name"]})
        except Exception as exc:
            has_failures = True
            frappe.db.set_value(
                "Staged Group Member",
                item["name"],
                {"staging_status": "Failed", "error_message": str(exc)},
            )
            outcomes.append({"rowId": item["row_id"], "status": "Failed", "error": str(exc)})

    batch_doc.status = "Partially Imported" if has_failures else "Completed"
    batch_doc.save()

    return {"batchName": batch_name, "status": batch_doc.status, "outcomes": outcomes}


@frappe.whitelist()
def retry_failed_rows(batch_name: str):
    """Retries only rows currently marked Failed in the specified batch."""
    _assert_permissions("write")
    failed = frappe.get_all(
        "Staged Group Member",
        filters={"batch": batch_name, "staging_status": "Failed"},
        fields=["name", "row_id"],
    )

    retried = []
    for item in failed:
        frappe.db.set_value(
            "Staged Group Member",
            item["name"],
            {"staging_status": "Processed", "error_message": ""},
        )
        _log_audit(
            batch=batch_name,
            staged_member=item["name"],
            action="Retry",
            target_doctype="Staged Group Member",
            target_name=item["name"],
            details="Retried previously failed row.",
        )
        retried.append({"rowId": item["row_id"], "recordName": item["name"], "status": "Processed"})

    return {"batchName": batch_name, "retriedCount": len(retried), "outcomes": retried}


@frappe.whitelist()
def list_batches():
    """Returns recent Group Import Batch documents visible to the current user."""
    _assert_permissions("read")
    return frappe.get_all(
        "Group Import Batch",
        fields=[
            "name",
            "group_label",
            "purpose",
            "source_type",
            "coverage_state",
            "status",
            "observed_count",
            "distinct_valid_numbers",
            "unresolved_conflict_count",
            "creation",
        ],
        order_by="creation desc",
        limit=50,
    )
