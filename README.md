# Smarty Group Contact Manager

Full-stack Frappe app (`smarty_group_manager`), React + Vite SPA (`frontend/`), and companion Chrome Manifest V3 extension (`extension/`) for **Smarty Software Pvt. Ltd.**

## Repository Architecture

- `smarty_group_manager/` — Frappe v15+ Python app (`Group Import Batch`, `Staged Group Member`, `Import Audit Log`, `/group-manager` portal route, and `smarty_group_manager.api.staging` endpoints)
- `frontend/` — React + TypeScript + Vite SPA inside the Frappe app, building to `smarty_group_manager/public/frontend/` and syncing `smarty_group_manager/www/group_manager.html`
- `shared/` — Shared pure TypeScript domain core (`contracts`, `coverage`, `contacts`), CSV/paste import, ExcelJS/CSV export, and English/Hindi locales
- `extension/` — Companion Chrome MV3 extension (`activeTab`, `scripting`, `sidePanel`, `connect-src 'none'`) for user-scrolled visible-list capture and offline review/export
- `scripts/package.mjs` — Packages `dist/` into `release/smarty-group-contact-manager-v1.0.0.zip`

## Development & Build Commands

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build        # builds frontend into Frappe public/frontend + extension into dist/
npm run test:e2e
npm run package
```

## Frappe Bench Installation (on target Frappe bench)

```bash
bench get-app <repo-url-or-local-path>
bench --site <site-name> install-app smarty_group_manager
bench --site <site-name> migrate
```

Then open `/group-manager` as an authenticated Frappe user (or launch from the Desk App Switcher).
