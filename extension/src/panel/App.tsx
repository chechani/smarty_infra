import { useState } from 'react';
import { getStrings, type LocaleCode } from '@shared/locales/index.ts';

type InputRoute = 'idle' | 'visible_list' | 'import_directory';

export function App() {
  const [locale, setLocale] = useState<LocaleCode>('en');
  const [route, setRoute] = useState<InputRoute>('idle');
  const t = getStrings(locale);

  return (
    <div className="sgcm-shell">
      <header className="sgcm-header">
        <div>
          <h1 className="sgcm-title">{t.appTitle}</h1>
          <p className="sgcm-subtitle">{t.sessionInMemoryWarning}</p>
        </div>
        <div className="sgcm-header-actions">
          <button
            type="button"
            className="sgcm-btn-secondary"
            onClick={() => setLocale(locale === 'en' ? 'hi' : 'en')}
          >
            {locale === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>
      </header>

      <main className="sgcm-main">
        <section className="sgcm-card">
          <h2 className="sgcm-section-title">{t.chooseInputRoute}</h2>
          <p className="sgcm-muted">{t.routeHint}</p>
          <div className="sgcm-stack">
            <button
              type="button"
              className="sgcm-btn-primary"
              onClick={() => setRoute('visible_list')}
            >
              {t.readOpenMemberList}
            </button>
            <button
              type="button"
              className="sgcm-btn-secondary"
              onClick={() => setRoute('import_directory')}
            >
              {t.importDirectory}
            </button>
          </div>
          {route !== 'idle' && (
            <p className="sgcm-status-note">
              {route === 'visible_list' ? t.visibleListPlaceholder : t.importDirectoryPlaceholder}
            </p>
          )}
        </section>
      </main>

      <footer className="sgcm-footer">
        <span className="sgcm-muted">{t.offlinePrivacyNotice}</span>
      </footer>
    </div>
  );
}
