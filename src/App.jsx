import { NavLink, Route, Routes } from 'react-router-dom';
import Entry from './pages/Entry.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Entries from './pages/Entries.jsx';

function Icon({ name }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'grid':
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>;
    case 'plus':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg>;
    case 'list':
      return <svg {...common}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></svg>;
    case 'bell':
      return <svg {...common}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>;
    default:
      return null;
  }
}

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/entry', label: 'New Entry', icon: 'plus' },
  { to: '/entries', label: 'Entries', icon: 'list' },
];

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark" />
          <span>Raise Mill</span>
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="side-card">
          <strong>New entry?</strong>
          <p>Speak, type, or take a photo of a bill. Check the preview, then save.</p>
          <NavLink to="/entry" className="side-btn">New Entry →</NavLink>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumb">Workspace</div>
          <div className="top-right">
            <button className="icon-btn" aria-label="Notifications">
              <Icon name="bell" />
              <span className="dot-badge" />
            </button>
            <div className="profile">
              <div className="avatar">SE</div>
              <div>
                <b>Admin</b>
                <small>Raise Mill</small>
              </div>
            </div>
          </div>
        </header>

        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/entry" element={<Entry />} />
            <Route path="/entries" element={<Entries />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
