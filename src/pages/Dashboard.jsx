import { useEffect, useMemo, useState } from 'react';
import { fetchData } from '../api.js';
import { buildAnalytics } from '../lib/analytics.js';
import { fmtINR, fmtNum } from '../lib/format.js';
import { BarChart, Donut, HBarList } from '../components/Charts.jsx';
import Table from '../components/Table.jsx';

const RANGES = [7, 14, 30];

const STATUS_COLORS = {
  saved: '#34d399',
  duplicate: '#fbbf24',
  error: '#f87171',
  cancelled: '#8b95b2',
  unknown: '#5b6786',
};

function Skeleton() {
  return (
    <section className="page">
      <h1>Admin Dashboard</h1>
      <div className="card"><div className="skeleton" /><div className="skeleton" style={{ width: '60%' }} /></div>
    </section>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [days, setDays] = useState(14);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, []);

  const a = useMemo(() => (data ? buildAnalytics(data, days) : null), [data, days]);

  if (error) return <div className="alert error">Data load nahi hua: {error}</div>;
  if (!a) return <Skeleton />;

  const kpis = [
    { label: 'Total entries', value: fmtNum(a.totalEntries), icon: '🧾', color: '#7c5cff' },
    { label: 'Sales value', value: fmtINR(a.totalSales), icon: '📈', color: '#5b8cff' },
    { label: 'Amount received', value: fmtINR(a.totalReceived), icon: '💰', color: '#34d399' },
    { label: 'Saved / issues', value: `${fmtNum(a.savedCount)} / ${fmtNum(a.issueCount)}`, icon: '⚠️', color: '#fbbf24' },
  ];

  const statusParts = a.statusCounts.map((s) => ({
    label: s.label,
    value: s.value,
    color: STATUS_COLORS[s.label] || STATUS_COLORS.unknown,
  }));

  const sheetParts = [
    { label: 'Sales', value: a.entriesBySheet[0].value, color: '#7c5cff' },
    { label: 'Payments', value: a.entriesBySheet[1].value, color: '#22d3ee' },
    { label: 'Customers', value: a.entriesBySheet[2].value, color: '#f472b6' },
  ];

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="lead">Sab entries ka live overview, sheet aur customer ke hisaab se.</p>
        </div>
        <div className="seg">
          {RANGES.map((r) => (
            <button key={r} className={r === days ? 'active' : ''} onClick={() => setDays(r)}>
              Last {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="stats">
        {kpis.map((k, i) => (
          <div key={k.label} className="card stat" style={{ '--c': k.color, animationDelay: `${i * 80}ms` }}>
            <div className="stat-icon">{k.icon}</div>
            <span>{k.label}</span>
            <strong>{k.value}</strong>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card panel span-2">
          <div className="panel-head">
            <h2>Entries per day</h2>
            <span className="muted small">saved entries, last {days} din</span>
          </div>
          <BarChart data={a.series} color="#7c5cff" />
        </div>

        <div className="card panel">
          <div className="panel-head"><h2>Entries by sheet</h2></div>
          <Donut parts={sheetParts} centerLabel="entries" centerValue={fmtNum(a.totalEntries)} />
        </div>

        <div className="card panel">
          <div className="panel-head"><h2>Status</h2></div>
          <Donut parts={statusParts.length ? statusParts : [{ label: 'none', value: 0, color: '#333' }]} centerLabel="log rows" centerValue={fmtNum(a.savedCount + a.issueCount)} />
        </div>

        <div className="card panel">
          <div className="panel-head"><h2>Amount received by customer</h2></div>
          <HBarList items={a.receivedByCustomer} color="#34d399" empty="Payments tab me abhi data nahi hai." />
        </div>

        <div className="card panel">
          <div className="panel-head"><h2>Sales value by customer</h2></div>
          <HBarList items={a.salesByCustomer} color="#7c5cff" empty="Sales tab me abhi data nahi hai." />
        </div>
      </div>

      <h2>Recent activity</h2>
      <Table rows={(data.log || []).slice(-10).reverse()} />
    </section>
  );
}
