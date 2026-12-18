# Smarty Group Contact Manager
## Development specification and Codex implementation brief

**Owner** Smarty Software Pvt. Ltd. · **Version** 1.0 · **Target** Private Chrome extension on Windows · **Status** Proposed for implementation

### 1. Assignment for the developer

Build a working local tool that lets an authorised operator turn one WhatsApp group member list into a reviewed Excel directory. Preserve name-only entries, flag uncertain identities and show how much of the list was actually observed. A second, independent input route accepts an authorised directory file. Deliver source, reproducible build, unpacked extension, tests and operator guide. Work through the milestones below. Do not stop after a UI mock-up.

The first business case is a professional group with over 1,000 members. The supplied screenshot shows a collapsed Group info panel. It includes “You”, named contacts, a profile name with a separate phone, number-only members, administrator badges, status text and “View all (1,001 more)”. That last value describes additional rows. It cannot establish the full group size. Use fictional data in the repository.

**Success means** the operator can distinguish three different figures at a glance.

- How many member positions were observed?
- How many distinct usable numbers were found?
- How many records still need human review?

A workbook containing 800 numbers from 1,000 observed positions may be correct. Inventing the other 200 numbers would be a defect.

### 2. Scope and operating boundaries

| Release | Deliverables |
|---|---|
| V1 | Private Manifest V3 extension, user-initiated visible-list capture, manual scrolling, CSV/paste input, review, XLSX and CSV output, reset |
| V1.1 | Optional local address-book comparison, saved mapping presets without contact data, comparison of two authorised exports |
| V2 | Separately enabled Smarty ReachOut staging and reviewed import into the appropriate Frappe site |

Build the visible-list adapter against synthetic fixtures first. Confirm applicable platform permissions and the organisation’s authority for the intended collection before live use. WhatsApp restricts unauthorised collection. A group admin badge alone does not establish permission. If the live route is unavailable, retain the complete file-based workflow using an authorised administrator roster or voluntary member submissions.

- Read only member fields displayed in the selected list while capture is active. Keep the user in control of scrolling. No background scanning, opening profiles, reading chats, inspecting private application state, intercepting traffic or working around hidden numbers.
- Exclude photos, About text, messages, activity history and unrelated contact lists. Do not infer profession, affiliation or consent from a display name.
- No automatic outreach, broadcasts, CRM writes, scheduled runs or uploads in V1. Directory inclusion never sets marketing permission.
- Keep data in extension memory. Bundle all dependencies locally. No analytics, remote fonts, remote code or contact-bearing logs. Exported files remain on the operator’s device after reset. Explain that clearly.

### 3. Operator workflow

1. Open WhatsApp Web in Chrome, choose the group, open Group info and select **View all**. Clear any member search and scroll to the top.
2. Click the Smarty toolbar icon. Open a compact side panel. Offer **Read open member list** and **Import directory**. Make file import available even when WhatsApp is closed.
3. Display the detected group title for confirmation or request a manual label. Ask for directory purpose and confirmation of authorised use. Record the source of any total, whether displayed or entered. Allow an unknown total.
4. Run **Check list**. Show up to five masked examples, the fields detected and any warnings. If the view is collapsed, filtered, ambiguous or unsupported, explain how to correct it. Never silently switch to reading the whole page.
5. Click **Start** and scroll through the member list. Display live counts, last observed position where available and a warning when scrolling skips rows. Provide **Pause**, **Resume**, **Finish and review** and **Discard**.
6. On finish, disconnect observation. Show review filters, conflicting identities and coverage. Let the operator return to the same list to fill gaps when session continuity can be established.
7. Choose **Export Excel** by default or **Export CSV**. Show the scope and counts before writing. Require an explicit “Export partial list” action for incomplete or uncertain coverage. Permit name-only directory records.
8. Offer **Clear session** after download. Confirm before discarding unexported work. On panel closure or reload, session memory is lost. Warn before starting and support partial downloads during long sessions.

**Example panel text**

> 742 positions observed out of 1,015 reported. 603 distinct valid numbers. 119 rows have no visible number. 20 rows need number review. Positions 318–329 were skipped. Scroll back to fill the gap.

Only show position-based language when trustworthy positions exist. Otherwise show “742 candidate rows · coverage unknown”. Label examples as synthetic in demos.

### 4. Interface specification

Use a light, compact layout consistent with Frappe Desk. Target 360–480 px side panel width, 13–14 px system font, clear keyboard focus, labelled controls and text alongside colour indicators. Keep the group title and session state fixed at the top. Keep the primary action visible at the bottom. Use a full-width expandable detail view for resolving conflicts.

| Area | Behaviour |
|---|---|
| Header | Group label, input mode, current state, clear action |
| Progress | Observed positions or candidate count, distinct valid phones, missing phones, review count |
| Filters | All, admins, name only, invalid phone, conflicts, excluded, self |
| Review list | Masked number by default, name, role, issue, include checkbox, details |
| Detail | Original values, proposed correction, reason, keep both, exclude or undo |
| Export | Format, include self, include unresolved rows, summary of selected rows |

Default to excluding self from the directory and including self in coverage. Preserve unresolved rows in Review even if omitted from Members, unless explicitly discarded. Show a warning if Review includes personal data. Provide a summary-only download with no member details. Support Hindi and English labels through locale dictionaries. Unsupported labels must produce Unknown.

### 5. Architecture and build

Use TypeScript strict mode, React, Vite with separate extension entry points, Vitest, Playwright, a locally bundled phone parser such as libphonenumber-js/max, a CSV parser and a browser-compatible XLSX writer such as ExcelJS. Verify browser bundling before committing to the writer. Pin dependencies and commit the lockfile.

~~~text
extension/
  public/manifest.json
  src/worker.ts                  toolbar action and panel opening
  src/panel/                     session owner, review, download
  src/content/adapter.ts         scoped DOM inspection
  src/content/observe.ts         sampling and disconnect
  src/core/contracts.ts          typed messages and runtime validation
  src/core/coverage.ts           positions, gaps, consistency
  src/core/contacts.ts           phone parsing, duplicates, corrections
  src/io/import.ts               column mapping and paste parsing
  src/io/export.ts               shared projection and writers
  src/locales/                   English and Hindi
  tests/fixtures/                 synthetic member lists
  tests/unit/
  tests/e2e/
  docs/                          install, operator, maintenance, privacy
~~~

Suggested manifest starting point. Ensure build output matches every referenced path.

~~~json
{
  "manifest_version": 3,
  "name": "Smarty Group Contact Manager",
  "version": "1.0.0",
  "permissions": ["activeTab", "scripting", "sidePanel"],
  "action": {"default_title": "Open Smarty Group Contact Manager"},
  "background": {"service_worker": "worker.js", "type": "module"},
  "side_panel": {"default_path": "panel.html"},
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'none'; connect-src 'none'"
  }
}
~~~

Open the side panel directly from the action click. Bind it to the selected tab. On explicit Check list, verify the exact HTTPS origin https://web.whatsapp.com and top frame before injecting a packaged, isolated-world script with chrome.scripting. Check again inside the script. If access has expired, ask the operator to click the toolbar icon again. No permanent host access, cookies, history, debugger, clipboard-read or all-sites permissions. Use normal paste and file input. Download via a Blob URL and user-clicked anchor in the panel. Revoke URLs after use.

Keep records in the panel, independent of service worker suspension. Use a tab-specific Port between panel and content script. On disconnect, stop all observers and timers. Reject invalid message shapes, oversized batches, unexpected sessions and stale revisions. Render text as text, never as HTML.

~~~ts
type Role = 'admin' | 'member' | 'unknown'
type Source = 'visible_list' | 'csv' | 'paste'
type Observation = {
  sessionId: string
  batch: number
  position?: number
  displayName?: string
  phoneShown?: string
  role: Role
  self: boolean
  saved: 'saved' | 'unsaved' | 'unknown'
  observedAt: string
  source: Source
}
type Member = Observation & {
  rowId: string
  e164?: string
  phoneState: 'valid' | 'missing' | 'invalid' | 'needs_region'
  issues: string[]
  included: boolean
  correction?: { name?: string, phone?: string, reason: string }
}
~~~

Messages from panel are CHECK, START, PAUSE, RESUME, FINISH and CLEAR. Replies are PREVIEW, BATCH, WARNING, STOPPED and ERROR. Each contains sessionId and sequence. Acknowledge batches, ignore repeated sequence numbers and flag missed batches. Limit each batch to 100 rows. Split larger snapshots in order. Keep a single observer per tab. CLEAR invalidates the session before releasing buffers.

### 6. Member list adapter and large groups

The screenshot establishes visual examples only. It cannot establish DOM selectors. Keep all WhatsApp-specific logic behind a replaceable adapter with detect(), readContext(), readVisibleRows() and disconnect(). Verify against an authorised test group before labelling the adapter supported.

1. Identify a single open member list using visible heading, list structure and member rows. Prefer accessible names, roles and explicit position attributes when present. Avoid generated CSS class names as the sole signal. Exclude the chat sidebar, messages, group description, buttons, search results and controls.
2. Bind the current group context and list root. A manual group label is for export only. If the root disappears, group changes, search becomes active, the tab navigates or context becomes uncertain, freeze the session. Require a fresh check. Never combine groups.
3. Sample immediately, then on list scroll and scoped MutationObserver changes. Coalesce events per animation frame and take a trailing sample after rendering settles. Re-read row contents because virtual lists may recycle DOM nodes. Do not retain DOM references as identities.
4. Read only visible primary label, explicit phone field, self marker and role badge. A phone-only primary label is acceptable. Ignore phone-like text in status, group title or biography. Do not search entire row text for digits. Preserve Unicode and original display labels. Treat a leading tilde as display formatting, never proof of address-book status.
5. If reliable one-based member positions exist, index by session and position. Repeated identical observations are idempotent. Enrich blanks only with consistent evidence. Conflicting nonblank identities at one position freeze coverage and require review or restart. Reject non-member positions and headers.
6. Without reliable positions, align consecutive snapshots by an unambiguous ordered overlap. Use exact valid phones as strong anchors. Suppress identical repeated snapshots. Never merge two people solely because their names match. Retain uncertain occurrences in Review and label coverage unknown. Do not invent sequence numbers as evidence of coverage.
7. On reaching the bottom, record end observed. Finishing remains an operator action. A quiet or stationary list does not prove completion. If membership changes during the session, offer a fresh scan. Preserve the old run only as a separate partial export.

**Coverage calculation**

~~~text
if context changed or membership shifted -> INCONSISTENT
else if trustworthy positions or exact comparable total absent -> UNKNOWN
else if start and end seen and positions equal 1..N and no gaps -> RECONCILED
else -> PARTIAL
~~~

Compare the same population throughout, including self when counted by the source. Treat manual totals as reference only. Never display more than 100 percent. Show actual discrepancies. RECONCILED means observed positions agree with the source count. It says nothing about phone availability. For file input report imported, rejected and blank line counts separately with group coverage UNKNOWN.

### 7. Parsing, identity and review rules

| Visible evidence | Expected handling |
|---|---|
| You + admin badge | Self, admin, counted for coverage, excluded by default |
| Name with no phone | Retain name, blank phone, missing flag |
| Profile label and separate phone | Keep both, parse phone independently |
| Phone-only primary label | Blank name, retain phone as text |
| Same name at two positions | Keep both even when both lack numbers |
| Same valid phone under different names | One distinct number, retain both source rows, flag conflict |
| Masked, truncated or ambiguous phone | Preserve visible text, leave E.164 blank, review |
| Status containing another phone | Ignore status completely |
| No reliable saved-contact indicator | Unknown even if a name is displayed |

Keep raw phone text and parsed international E.164 separately. Normalise Unicode digits and spacing in a working copy. Reject partial strings, extensions requiring interpretation and multiple numbers in one field. Use explicit international prefixes where available. Offer India as a region choice for local numbers only after confirmation. Do not prepend +91 to every number. A format-valid phone is neither verified ownership nor proof of a WhatsApp account.

Separate repeated observations from duplicate phones. Calculate distinct valid numbers using a set of normalised numbers. Never collapse the membership ledger by phone. Let the operator choose a preferred name for a unique-number export. Keep disputed numbers out of that export until resolved. Preserve raw evidence and record corrections separately. Undo must recompute all counts.

For V1.1 address-book matching, import a local CSV with explicit column mapping. Join on exact normalised phone when possible. Offer name-only candidates for manual confirmation. Never silently fill a missing number from a matching name. Mark accepted numbers as address-book supplied. Exclude unrelated address-book entries from outputs.

### 8. Import and export contract

**Input** Accept UTF-8 CSV with optional BOM or pasted tab-separated rows. Offer a preview, delimiter selection and mapping to name, phone, role and self. Require a name or phone column. Keep phone values as strings. Reject rows with neither field and report line numbers. Use a configurable initial limit of 5 MB and 20,000 rows with clear errors. Do not execute formulas, load remote links or interpret imported consent fields as verified.

**Excel** Generate Smarty_Group_YYYYMMDD_HHmmss.xlsx using local time. Keep group names out of filenames by default. Use ISO timestamps with offset in the workbook. Freeze headers, enable filters, wrap long labels, use clear column widths and avoid merged data cells. Store phone fields as literal strings with text format. Use four worksheets.

| Sheet | Columns or content |
|---|---|
| Summary | Group, purpose, source, extraction time, adapter version, expected count and basis, observed count, gaps, coverage state, self count, selected count, distinct valid numbers, missing phones, invalid phones, unresolved issues |
| Members | Row ID, position, group, display name, phone shown, E.164, phone source, phone state, role, self, saved status, review flags, observed time |
| Unique Numbers | E.164, reviewed display name, linked row IDs, occurrence count, source, outreach permission default Unknown |
| Review | Row ID, issue code, raw name, raw phone, proposed correction, resolution, reason, include status |

Members contains selected rows only. Unique Numbers derives from selected valid rows with no unresolved identity conflict. Review includes unresolved and corrected rows by default with an option to omit personal details. Excluded records must never reappear in Unique Numbers. Summary separates full-session metrics from export metrics. For partial exports include PARTIAL or UNKNOWN in filename and Summary. Use INCONSISTENT for changed context.

**CSV** Offer Members or Unique Numbers separately. Write UTF-8 BOM, comma delimiter, CRLF and proper double-quote escaping. Include group and coverage state on each row. Neutralise spreadsheet formula prefixes including leading whitespace, control characters, equals, plus, minus and at-sign. For validated international numbers export a digits-only phone column labelled PhoneInternationalDigits and instruct users to import as text. Keep XLSX as the preferred format for exact plus-prefixed values. Never build a spreadsheet formula to display a number. Test both writers with hostile labels and Hindi text.

### 9. Optional Smarty ReachOut integration

Keep V2 in a separate feature build. V1 must function completely offline after the source page has loaded. Start V2 with an import preview against a test tenant. Verify actual site, DocTypes, field names, permissions and duplicate rules before writing any connector. Do not assume that a group member belongs in Smarty ReachOut or BCC LinkedIn Connection.

- Stage reviewed rows with batch ID, source group, capture timestamp, contact name, normalised phone, purpose and permission evidence if separately available.
- Resolve exact phone matches within the selected tenant. Show Create, Link existing, Conflict, Invalid and Skip counts. Default ambiguous matches to Skip. Never overwrite a verified name or number automatically.
- Require manual approval of the proposed changes. Enforce server-side permissions and a unique tenant, batch and row key for retries. Recheck existing records before creating across batches.
- Return per-row outcomes and ERP record IDs. Retry only failed rows. Store a minimal import audit. Avoid embedding API keys in the extension. Prefer a user-authenticated Frappe import page accepting the reviewed file.
- Record import provenance separately from outreach activity. Do not create a completed call, message, follow-up or campaign enrolment from membership. Respect existing opt-outs.

### 10. Test plan and release gates

Use generated fixtures only in automated tests. Provide a test-only manifest for local fixtures. Never ship its origin permissions. Add a browser test that loads the built extension, opens the panel, starts a session, scrolls a virtual list, downloads a workbook and reads it back with an independent parser.

| Test | Required result |
|---|---|
| Collapsed panel with 1,001 more | Prompt to expand, no assumed total |
| 1,015 indexed members, 24 recycled DOM rows | All 1,015 positions reconciled after complete scroll, no duplicates from repaint |
| Skip positions 318–329 | Exactly 12 missing, partial until recovered |
| Two identical names, no phones | Two indexed members retained |
| No positions, same names, repeated snapshots | No unsupported completeness claim, uncertain rows flagged |
| Number in status only | No phone captured |
| Group switch, search, panel close | Observation stops, no mixed rows or lingering capture |
| Conflicting phone at one position | Inconsistent state, no silent overwrite |
| Local numbers from different countries | No default country applied without confirmation |
| CSV commas, quotes, Hindi, emoji and formula-like names | Safe round trip, no executable cells |
| Export cancellation and reset | No unexpected download, old session cannot repopulate |
| Offline and permissions audit | No extension-origin outbound traffic or persistent contact storage |

**Deterministic acceptance dataset** Build 1,015 indexed rows comprising one self row with no phone, 800 rows with different valid synthetic phones, five further rows repeating five of those phones with conflicting names, 200 name-only rows and nine malformed phone rows. Include 12 admin badges across these categories. With self excluded, expect 1,014 Members, 800 distinct valid numbers, 200 missing selected phones, nine invalid selected phones and 795 eligible Unique Numbers before conflict resolution. After resolving all five conflicts, expect 800 eligible numbers. Count 12 admins across the full ledger. Assert these values in tests.

**Performance targets** On a documented Windows test machine, keep review filtering under 200 ms for 1,500 records and workbook generation under five seconds. Report measured results separately from targets. Verify a 30-minute session, repeated pause/resume and 10 resets without accumulated observers.

### 11. Implementation sequence and handover

1. **Core first.** Create typed contracts, fixture generator, import mapping, reconciliation tests and independent workbook read-back. Demonstrate a complete export from file input.
2. **Extension shell.** Implement action, side panel, session lifecycle, permissions and local downloads. Confirm no data is persisted.
3. **Visible-list adapter.** Build synthetic collapsed, virtualised, filtered and changed-group views. Verify detection and recovery. Document live compatibility separately. If live verification is unavailable, explicitly mark it unverified.
4. **Release review.** Run test suite, inspect packaged manifest, check permissions and outbound requests, review workbook in desktop Excel and document limitations. Deliver a versioned ZIP containing the built extension with manifest.json at its root.
5. **Later phases.** Keep address-book comparison and CRM work separate from the V1 release.

Provide npm scripts supporting the following commands from a clean checkout.

~~~bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
npm run package
~~~

**Operator installation** Extract the release ZIP to a stable folder. In Chrome, open chrome://extensions, enable Developer mode where organisation policy permits, choose Load unpacked and select the folder containing manifest.json. Pin the extension. Test file import with the synthetic sample before opening any authorised live group. For managed devices follow the organisation’s approved distribution process.

**Required handover** Include README, architecture note, operator guide, privacy and data-flow note, fixture generator, sample workbook, test report, compatibility matrix, known issues and release ZIP. List exact commands run, checks passed, failed or skipped, and any manual validation outstanding. Do not claim live WhatsApp compatibility from simulated tests.

### 12. References for implementation review

- [Chrome activeTab permission](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
- [Chrome Scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [WhatsApp Terms of Service](https://www.whatsapp.com/legal/terms-of-service)
- [OWASP CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection)

Review current platform terms and Chrome compatibility at release. The live adapter depends on the rendered interface and can require maintenance when WhatsApp changes its layout.
