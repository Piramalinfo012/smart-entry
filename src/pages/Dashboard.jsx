import { useEffect, useState } from 'react';
import { fetchData } from '../api.js';

function sum(rows, key) {
  return rows.reduce((acc, r) => acc + (Number(String(r[key] ?? '').replace(/,/g, '')) || 0), 0);
}

function fmt(n) {
  return n.toLocaleString('en-IN');
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error">Data load nahi hua: {error}</div>;
  if (!data) return <p className="muted">Loading...</p>;

  const sales = data.sales || [];
  const payments = data.payments || [];
  const customers = data.customers || [];
  const log = data.log || [];

  const totalSales = sum(sales, 'Total Amount');
  const totalReceived = sum(payments, 'Amount Received');

  return (
    <section>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="card stat"><span>Total Sales</span><strong>{fmt(totalSales)}</strong></div>
        <div className="card stat"><span>Total Received</span><strong>{fmt(totalReceived)}</strong></div>
        <div className="card stat"><span>Outstanding</span><strong>{fmt(totalSales - totalReceived)}</strong></div>
        <div className="card stat"><span>Customers</span><strong>{customers.length}</strong></div>
      </div>

      <h2>Recent activity</h2>
      <Table rows={log.slice(-10).reverse()} />
    </section>
  );
}

export function Table({ rows }) {
  if (!rows.length) return <p className="muted">Abhi koi data nahi hai.</p>;
  const cols = Object.keys(rows[0]);
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{cols.map((c) => <td key={c}>{r[c] ?? ''}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
