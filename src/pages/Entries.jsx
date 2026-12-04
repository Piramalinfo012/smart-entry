import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';
import Table from '../components/Table.jsx';

const TABS = ['sales', 'purchases', 'expenses', 'production', 'payments', 'customers', 'log'];

export default function Entries() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('sales');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error">Data load nahi hua: {error}</div>;
  if (!data) {
    return (
      <section className="page">
        <h1>Entries</h1>
        <div className="card"><div className="skeleton" /><div className="skeleton" style={{ width: '70%' }} /></div>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>Entries</h1>
      <p className="lead">Raise Mill ki sari entries, tab ke hisaab se.</p>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} <span className="muted">({(data[t] || []).length})</span>
          </button>
        ))}
      </div>
      <Table rows={data[tab] || []} />
    </section>
  );
}
