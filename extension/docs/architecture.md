# Architecture Note

- **Shared Core (`shared/`)**: Pure TypeScript contracts, coverage state machine, `libphonenumber-js/max` parsing, CSV/paste import, 4-sheet ExcelJS/CSV export, and English/Hindi locale dictionaries shared by both the Frappe `frontend/` SPA and the `extension/` side panel.
- **Frappe App (`smarty_group_manager/`)**: Standalone staging DocTypes (`Group Import Batch`, `Staged Group Member`, `Import Audit Log`), `/group-manager` portal entry (`www/group_manager.py`), and `api/staging.py` endpoints enforcing permissions, exact E.164 matching, idempotent `(site, batch_id, row_id)` keys, and `outreach_permission = "Unknown"` defaults.
- **Frontend SPA (`frontend/`)**: React + Vite app built directly into `smarty_group_manager/public/frontend/` and wired to `www/group_manager.html` with CSRF protection.
- **Companion Chrome Extension (`extension/`)**: Keeps all captured observations strictly in side-panel memory (`connect-src 'none'`, zero `chrome.storage` persistence) and isolates WhatsApp DOM logic behind `MemberListAdapter`.
