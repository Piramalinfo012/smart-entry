import { NavLink, Route, Routes } from 'react-router-dom';
import Entry from './pages/Entry.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Entries from './pages/Entries.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-text">Smart Entry</span>
        </div>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/entry">New Entry</NavLink>
          <NavLink to="/entries">Entries</NavLink>
        </nav>
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/entry" element={<Entry />} />
          <Route path="/entries" element={<Entries />} />
        </Routes>
      </main>
    </div>
  );
}
