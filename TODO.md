# Smarty Group Contact Manager — Full-Stack Implementation Plan & TODO

Based on [Smarty_Group_Contact_Manager_Development_Spec.md](Smarty_Group_Contact_Manager_Development_Spec.md) (v1.0) + Frappe App & Frontend architecture.

---

## Milestone 0 — Project & Frappe App Bootstrap
- [x] Create shared TypeScript core package (`shared/src/core`, `io`, `locales`)
- [x] Create Frappe app (`smarty_group_manager/`) with `pyproject.toml`, `hooks.py`, `modules.txt`, `www/group_manager.py`, and staging DocTypes (`Group Import Batch`, `Staged Group Member`, `Import Audit Log`)
- [x] Create `frontend/` React + TypeScript + Vite SPA building into `smarty_group_manager/public/frontend/` and syncing `www/group_manager.html`
- [x] Wire companion MV3 `extension/` (`worker.ts`, `panel/`, `content/`, `tests/`) to `@shared/*`
- [ ] Run `npm install` (commit `package-lock.json` with pinned versions)
- [ ] Verify `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` (confirm `exceljs` bundles in browser & `content.js` builds standalone without dynamic chunk imports)

---

## Milestone 1 — Shared Core: Parsing, Reconciliation, Import & Export

### 1.1 Phone Parsing & Identity Rules (`shared/src/core/contacts.ts`)
- [ ] Normalise Unicode digits and spacing in a working copy while preserving raw `phoneShown`
- [ ] Parse explicit international prefixes with `libphonenumber-js/max`
- [ ] Reject partial strings, masked numbers, extensions requiring interpretation, and multi-number fields (leave `e164` blank, flag for Review)
- [ ] Mark numbers without country code as `needs_region`; apply India (`IN`) or chosen region **only** after explicit operator confirmation
- [ ] Calculate distinct valid numbers from a normalised E.164 set without collapsing the membership ledger
- [ ] Detect conflicting names sharing the same valid E.164, retain all source rows, exclude disputed numbers from `Unique Numbers` until resolved, and support full **Undo** recomputing all counts

### 1.2 Coverage Reconciliation (`shared/src/core/coverage.ts`)
- [ ] Position-indexed reconciliation (`1..N`): idempotent repeats, consistent blank enrichment, conflict-at-position freeze -> `INCONSISTENT`
- [ ] Non-indexed snapshot overlap alignment using exact valid phone anchors (never merge solely on matching names, label coverage `UNKNOWN`)
- [ ] Exact state machine (`INCONSISTENT`, `UNKNOWN`, `RECONCILED`, `PARTIAL`), gap range calculation (`318–329`), capped at 100%

### 1.3 Import & Export Writers (`shared/src/io/import.ts`, `export.ts`)
- [ ] CSV/paste preview & mapping via `papaparse` (UTF-8 BOM, `5 MB` / `20,000` row limits, phone kept as string, line-numbered rejections, coverage `UNKNOWN`)
- [ ] `ExcelJS` 4-sheet workbook writer (`Summary`, `Members`, `Unique Numbers`, `Review`) with local timestamp filename, ISO timestamps with offset, frozen headers, filters, text-formatted phones, and summary-only / partial-export modes
- [ ] RFC-4180 CSV writer (`Members` / `Unique Numbers`) with UTF-8 BOM, CRLF, OWASP formula neutralisation, and `PhoneInternationalDigits`
- [ ] Vitest suite passing all 12 spec scenarios + **1,015-row deterministic acceptance dataset** (`1,014` Members, `800` distinct valid phones, `200` missing, `9` invalid, `795` -> `800` Unique Numbers, `12` admins)

---

## Milestone 2 — Frappe Backend API & Frontend SPA (`smarty_group_manager/` + `frontend/`)

### 2.1 Frappe Staging Backend (`smarty_group_manager/api/staging.py` & DocTypes)
- [ ] Add Frappe unit tests (`test_group_import_batch.py`, `test_staged_group_member.py`, `test_import_audit_log.py`) covering permission checks, idempotency keys, exact E.164 match classification (`Create`, `Link existing`, `Conflict`, `Invalid`, `Skip`), and `Opted Out` protection
- [ ] Add batch detail endpoint (`get_batch_detail`) returning staged rows, audit trail, and failed-row filter
- [ ] Add optional XLSX import parser / validation helper on frontend so reviewed `.xlsx` workbooks exported from the Chrome extension can be uploaded directly into `/group-manager`

### 2.2 Frontend SPA (`frontend/src/`)
- [ ] Build multi-step Import & Paste Mapper (file upload `.xlsx`/`.csv` or paste TSV, delimiter selector, column mapping, validation counts)
- [ ] Build Frappe Desk-style Review & Conflict Resolver (filters: `All`, `Admins`, `Name only`, `Invalid phone`, `Conflicts`, `Excluded`, `Self`; masked phone display; detail drawer; undo)
- [ ] Build Export Controls (Excel 4-sheet, CSV `Members` / `Unique Numbers`, summary-only, explicit partial export confirmation)
- [ ] Build **Frappe Staging & Approval** workspace (`previewStagingBatch` dry-run counts -> manual **Approve & Stage** -> **Process Batch** -> **Retry Failed Rows** -> Audit Log viewer)
- [ ] Complete English (`en.ts`) and Hindi (`hi.ts`) dictionary coverage

---

## Milestone 3 — Companion Chrome Extension (`extension/`)
- [ ] Wire `worker.ts` + `activeTab` origin check (`https://web.whatsapp.com` top frame only) + `chrome.scripting.executeScript`
- [ ] Build side panel session owner (`panel/`) matching the Frappe-style compact UI (`360–480 px`, in-memory only, Port sequence tracking, gap alerts, partial downloads, `Clear session`)
- [ ] Implement `ScopedMemberListAdapter` (`adapter.ts`) and RAF-coalesced single-observer capture (`observe.ts`, `MAX_BATCH_SIZE = 100`, freeze on group switch/search/root loss)
- [ ] Build synthetic Playwright HTML fixtures (collapsed `1,001 more`, `1,015` virtualised with `24` recycled rows, gap recovery `318–329`, non-indexed, hostile labels) + test-only `manifest.test.json`
- [ ] Pass Playwright E2E test (capture -> download `.xlsx` -> read back via `ExcelJS`) and Windows performance targets (`< 200 ms` filter for 1,500 rows, `< 5 s` XLSX generation, 30-min / 10-reset leak check)

---

## Milestone 4 — Bench Verification, Audit & Release Packaging
- [ ] Install and migrate `smarty_group_manager` on a Frappe bench (`bench get-app`, `install-app`, `migrate`, `bench run-tests --app smarty_group_manager`)
- [ ] Run full JS verification from clean checkout: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run package`
- [ ] Finalise operator, maintenance, compatibility matrix, test report, and sample workbook in `extension/docs/`
- [ ] Audit `release/smarty-group-contact-manager-v1.0.0.zip` (`manifest.json` at root, no test manifest, `connect-src 'none'`, desktop Excel check)

---

## Deferred Phases
- **V1.1**: Local address-book CSV comparison (manual candidate confirmation only), mapping presets without contact data, comparison of two authorised exports
- **V2 CRM Connectors**: Optional mapping from `Staged Group Member` into target Smarty ReachOut / CRM DocTypes once target site DocType names and duplicate rules are confirmed
