import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';
import { Table } from './Dashboard.jsx';

const TABS = ['sales', 'payments', 'customers', 'log'];

export default function Entries() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('sales');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error">Data load nahi hua: {error}</div>;
  if (!data) return <p className="muted">Loading...</p>;

  return (
    <section>
      <h1>Entries</h1>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? '' : 'secondary'} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)} ({(data[t] || []).length})
          </button>
        ))}
      </div>
      <Table rows={data[tab] || []} />
    </section>
  );
}
