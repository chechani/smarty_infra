import { useState } from 'react';
import { getStrings, type LocaleCode } from '@shared/locales/index.ts';

type WorkspaceTab = 'import_review' | 'staging_batches';

export function App() {
  const [locale, setLocale] = useState<LocaleCode>('en');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('import_review');
  const t = getStrings(locale);
  const currentUser = window.sgcm_boot?.currentUser;

  return (
    <div className="sgcm-page">
      <header className="sgcm-topbar">
        <div>
          <h1 className="sgcm-topbar-title">{t.appTitle}</h1>
          <p className="sgcm-topbar-subtitle">{t.frappeStagingTitle}</p>
        </div>
        <div className="sgcm-topbar-actions">
          {currentUser && currentUser !== '{{ current_user }}' && (
            <span className="sgcm-badge">{currentUser}</span>
          )}
          <button
            type="button"
            className="sgcm-btn-secondary"
            onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
          >
            {locale === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>
      </header>

      <nav className="sgcm-tabs" aria-label="Workspace views">
        <button
          type="button"
          className={activeTab === 'import_review' ? 'sgcm-tab active' : 'sgcm-tab'}
          onClick={() => setActiveTab('import_review')}
        >
          {t.importDirectory}
        </button>
        <button
          type="button"
          className={activeTab === 'staging_batches' ? 'sgcm-tab active' : 'sgcm-tab'}
          onClick={() => setActiveTab('staging_batches')}
        >
          Frappe Staging Batches
        </button>
      </nav>

      <main className="sgcm-content">
        {activeTab === 'import_review' ? (
          <section className="sgcm-panel">
            <h2>{t.importDirectory}</h2>
            <p className="sgcm-muted">{t.frappeStagingHint}</p>
            <p className="sgcm-notice">
              Review workflow, conflict resolution, XLSX/CSV export, and dry-run Frappe staging preview will be wired in Milestones 1–2.
            </p>
          </section>
        ) : (
          <section className="sgcm-panel">
            <h2>Staged Group Import Batches</h2>
            <p className="sgcm-muted">
              Lists Group Import Batch records and manual approval / failed-row retry actions from Frappe.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
