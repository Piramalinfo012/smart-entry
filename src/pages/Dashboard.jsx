import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';

function sum(rows, key) {
  return rows.reduce((acc, r) => acc + (Number(String(r[key] ?? '').replace(/,/g, '')) || 0), 0);
}

function fmt(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

const STATS = [
  { key: 'sales', label: 'Total Sales', icon: '📈', color: '#7c5cff' },
  { key: 'received', label: 'Total Received', icon: '💰', color: '#34d399' },
  { key: 'outstanding', label: 'Outstanding', icon: '⏳', color: '#fbbf24' },
  { key: 'customers', label: 'Customers', icon: '👥', color: '#22d3ee' },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error">Data load nahi hua: {error}</div>;
  if (!data) {
    return (
      <section className="page">
        <h1>Dashboard</h1>
        <div className="card"><div className="skeleton" /><div className="skeleton" style={{ width: '60%' }} /></div>
      </section>
    );
  }

  const sales = data.sales || [];
  const payments = data.payments || [];
  const customers = data.customers || [];
  const log = data.log || [];

  const totalSales = sum(sales, 'Total Amount');
  const totalReceived = sum(payments, 'Amount Received');
  const values = {
    sales: totalSales,
    received: totalReceived,
    outstanding: totalSales - totalReceived,
    customers: customers.length,
  };

  return (
    <section className="page">
      <h1>Dashboard</h1>
      <p className="lead">Aaj ka overview. Har entry ke saath ye apne aap update hota hai.</p>

      <div className="stats">
        {STATS.map((s, i) => (
          <div key={s.key} className="card stat" style={{ '--c': s.color, animationDelay: `${i * 80}ms` }}>
            <div className="stat-icon">{s.icon}</div>
            <span>{s.label}</span>
            <strong>{s.key === 'customers' ? values[s.key] : fmt(values[s.key])}</strong>
          </div>
        ))}
      </div>

      <h2>Recent activity</h2>
      <Table rows={log.slice(-10).reverse()} />
    </section>
  );
}

export function Table({ rows }) {
  if (!rows.length) return <div className="card muted">Abhi koi data nahi hai.</div>;
  const cols = Object.keys(rows[0]);
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ animationDelay: `${i * 40}ms` }}>
              {cols.map((c) => <td key={c}>{r[c] ?? ''}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
