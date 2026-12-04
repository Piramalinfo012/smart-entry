import { useEffect, useMemo, useState } from 'react';
import { fetchData } from '../api.js';
import { buildAnalytics } from '../lib/analytics.js';
import { fmtINR, fmtNum, fmtTime, summarizeDetails, parseJSON, toNumber } from '../lib/format.js';
import { LineChart, Sparkline, Donut, HBarList } from '../components/Charts.jsx';
import Calendar from '../components/Calendar.jsx';

const RANGES = [7, 14, 30];

const STATUS_COLORS = {
  saved: '#10b981',
  duplicate: '#f59e0b',
  error: '#ef4444',
  cancelled: '#94a3b8',
  unknown: '#cbd5e1',
};

const SHEET_COLOR = { Sales: '#3b5bdb', Payments: '#10b981', Customers: '#8b5cf6', Purchases: '#f59e0b', Expenses: '#ef4444', Production: '#06b6d4', Log: '#94a3b8' };

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function Skeleton() {
  return (
    <section className="page">
      <div className="card hero-skel"><div className="skeleton" /><div className="skeleton" style={{ width: '60%' }} /></div>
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

  if (error) return <div className="alert error">Could not load data: {error}</div>;
  if (!a) return <Skeleton />;

  const labels = a.series.map((s) => s.label);
  const recent = (data.log || []).slice(-8).reverse();
  const SHEET_COLORS = ['#3b5bdb', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];
  const sheetParts = a.entriesBySheet.map((s, i) => ({ label: s.label, value: s.value, color: SHEET_COLORS[i] }));
  const statusParts = a.statusCounts.map((s) => ({ label: s.label, value: s.value, color: STATUS_COLORS[s.label] || STATUS_COLORS.unknown }));

  const kpis = [
    { label: 'Total entries', value: fmtNum(a.totalEntries), sub: `${fmtNum(a.savedCount)} saved`, spark: a.series.map((s) => s.value), color: '#3b5bdb', icon: '🧾', tint: '#e8edff' },
    { label: 'Sales value', value: fmtINR(a.totalSales), sub: 'Sales tab total', spark: a.dailySales, color: '#8b5cf6', icon: '📈', tint: '#f1e9ff' },
    { label: 'Amount received', value: fmtINR(a.totalReceived), sub: 'Payments tab total', spark: a.dailyReceived, color: '#10b981', icon: '💰', tint: '#e3f8ef' },
    { label: 'Expenses + purchases', value: fmtINR(a.totalExpenses + a.totalPurchases), sub: `purchases ${fmtINR(a.totalPurchases)} · expenses ${fmtINR(a.totalExpenses)}`, spark: a.series.map((s) => s.value), color: '#f59e0b', icon: '🏭', tint: '#fff4de' },
  ];

  return (
    <section className="page">
      <div className="hero">
        <div>
          <p className="hero-greet">{greeting()} 👋</p>
          <h1 className="hero-title">Entries <span>overview</span></h1>
          <p className="lead">{fmtNum(a.todaySaved)} entries saved today. Everything is live from the sheet.</p>
        </div>
        <div className="hero-shapes" aria-hidden="true">
          <span className="shape s1" /><span className="shape s2" /><span className="shape s3" />
        </div>
      </div>

      <div className="kpi-row">
        {kpis.map((k, i) => (
          <div key={k.label} className="card kpi" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="kpi-top">
              <div className="kpi-icon" style={{ background: k.tint }}>{k.icon}</div>
              <Sparkline values={k.spark} color={k.color} />
            </div>
            <span className="kpi-label">{k.label}</span>
            <strong className="kpi-value">{k.value}</strong>
            <small className="kpi-sub">{k.sub}</small>
          </div>
        ))}
      </div>

      <div className="grid-main">
        <div className="card panel span-2">
          <div className="panel-head">
            <div>
              <h2>Sales vs received</h2>
              <p className="muted small">Daily sales and money received, last {days} days</p>
            </div>
            <div className="panel-tools">
              <span className="legend-dot" style={{ background: '#3b5bdb' }} /> <span className="muted small">Sales</span>
              <span className="legend-dot" style={{ background: '#10b981' }} /> <span className="muted small">Received</span>
              <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="select" aria-label="Range">
                {RANGES.map((r) => <option key={r} value={r}>Last {r} days</option>)}
              </select>
            </div>
          </div>
          <LineChart
            labels={labels}
            series={[
              { name: 'Sales', color: '#3b5bdb', values: a.dailySales },
              { name: 'Received', color: '#10b981', values: a.dailyReceived },
            ]}
          />
        </div>

        <div className="card panel">
          <div className="panel-head">
            <h2>Latest entries</h2>
          </div>
          <ul className="upcoming">
            {recent.length === 0 && <li className="muted">No entries yet.</li>}
            {recent.slice(0, 5).map((r, i) => {
              const d = parseJSON(r.Details);
              const amount = toNumber(d.payment_amount ?? d.total_amount);
              const color = SHEET_COLOR[r.Sheet] || '#94a3b8';
              return (
                <li key={i} className="up-item">
                  <span className="up-dot" style={{ background: color }} />
                  <div className="up-body">
                    <b>{d.customer || d.supplier || d.category || r.Source || 'Entry'}</b>
                    <small>{r.Sheet || '—'} · {fmtTime(r.Timestamp)}</small>
                  </div>
                  {amount > 0 && <span className="up-amount">{fmtINR(amount)}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="grid-main">
        <div className="card panel span-2">
          <div className="panel-head">
            <h2>Recent activity</h2>
          </div>
          <div className="table-wrap plain">
            <table>
              <thead>
                <tr><th>Customer</th><th>Sheet</th><th>Summary</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recent.length === 0 && <tr><td colSpan={4} className="muted">No data yet.</td></tr>}
                {recent.map((r, i) => {
                  const d = parseJSON(r.Details);
                  return (
                    <tr key={i}>
                      <td><b>{d.customer || d.supplier || d.category || d['Customer Name'] || '—'}</b><small className="cell-sub">{fmtTime(r.Timestamp)}</small></td>
                      <td><span className="sheet-pill" style={{ color: SHEET_COLOR[r.Sheet] || '#64748b' }}>{r.Sheet || '—'}</span></td>
                      <td className="muted">{summarizeDetails(r.Details)}</td>
                      <td><span className={`badge ${r.Status || 'unknown'}`}>{r.Status || 'unknown'}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card panel">
          <div className="panel-head"><h2>Calendar</h2></div>
          <Calendar activeDays={a.activeDays} />
        </div>
      </div>

      <div className="grid-3">
        <div className="card panel">
          <div className="panel-head"><h2>Received by customer</h2></div>
          <HBarList items={a.receivedByCustomer} color="#10b981" empty="No data in the Payments tab yet." />
        </div>
        <div className="card panel">
          <div className="panel-head"><h2>Sales by customer</h2></div>
          <HBarList items={a.salesByCustomer} color="#3b5bdb" empty="No data in the Sales tab yet." />
        </div>
        <div className="card panel">
          <div className="panel-head"><h2>Entries by sheet</h2></div>
          <Donut parts={sheetParts} centerLabel="entries" centerValue={fmtNum(a.totalEntries)} />
          <div className="status-wrap">
            <h3>Status</h3>
            <Donut parts={statusParts.length ? statusParts : [{ label: 'none', value: 0, color: '#e2e8f0' }]} centerLabel="log rows" centerValue={fmtNum(a.savedCount + a.issueCount)} />
          </div>
        </div>
      </div>
    </section>
  );
}
