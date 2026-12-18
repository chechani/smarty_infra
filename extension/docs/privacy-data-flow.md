# Privacy & Data-Flow Note

- **Local-only processing**: All dependencies (`libphonenumber-js/max`, `papaparse`, `exceljs`, `react`) are bundled locally. `content_security_policy` enforces `connect-src 'none'`.
- **No persistence**: Contact data is never written to `chrome.storage`, `localStorage`, IndexedDB, cookies, or contact-bearing logs.
- **Scoped read**: Visible-list capture reads only the open member list's visible primary label, explicit phone field, self marker, and role badge while capture is active. Photos, About/status text, chat messages, and activity history are excluded.
- **Retention**: Downloaded workbooks and CSVs stay in the operator's chosen download directory after **Clear session**.
