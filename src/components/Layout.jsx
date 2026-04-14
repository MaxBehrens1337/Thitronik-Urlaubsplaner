import { APP_VIEWS } from '../constants/appConstants';

export function Layout({ activeView, setActiveView, children, theme, toggleTheme }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img src="/thitronik-logo.svg" alt="Thitronik" />
          <div>
            <h1>Thitronik Support – Urlaubsplaner Pro</h1>
            <p>Interne Planung • Lokal gespeichert</p>
          </div>
        </div>
        <button className="theme-btn" onClick={toggleTheme} aria-label="Farbschema wechseln">
          {theme === 'light' ? '🌙 Darkmode' : '☀️ Lightmode'}
        </button>
      </header>
      <nav className="tabs">
        {APP_VIEWS.map((view) => (
          <button key={view.key} className={activeView === view.key ? 'active' : ''} onClick={() => setActiveView(view.key)}>
            {view.label}
          </button>
        ))}
      </nav>
      <main>{children}</main>
    </div>
  );
}
