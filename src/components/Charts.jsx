import { fmtINR, fmtNum } from '../lib/format.js';

// Smooth curve through points using Catmull-Rom to Bezier conversion.
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

// Two smooth lines over time, with a soft area under the first one.
export function LineChart({ labels, series, height = 260 }) {
  const W = 720;
  const H = height;
  const padL = 44;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const step = labels.length > 1 ? (W - padL - padR) / (labels.length - 1) : 0;
  const yFor = (v) => H - padB - (v / max) * (H - padT - padB);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const every = Math.ceil(labels.length / 8);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="activity chart" className="line-chart">
      <defs>
        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={series[0].color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={series[0].color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => {
        const y = yFor(max * t);
        return (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e6eaf3" strokeDasharray="4 6" />
            <text x={padL - 10} y={y + 4} textAnchor="end" className="axis">
              {fmtNum(Math.round(max * t))}
            </text>
          </g>
        );
      })}
      {series.map((s, si) => {
        const pts = s.values.map((v, i) => [padL + i * step, yFor(v)]);
        const line = smoothPath(pts);
        return (
          <g key={s.name}>
            {si === 0 && pts.length > 1 && (
              <path d={`${line} L${padL + (pts.length - 1) * step},${H - padB} L${padL},${H - padB} Z`} fill="url(#areaGrad)" />
            )}
            <path d={line} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round" pathLength="1" className="line-draw" style={{ animationDelay: `${si * 250}ms` }} />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 5 : 0} fill="#fff" stroke={s.color} strokeWidth="3">
                <title>{`${labels[i]} · ${s.name}: ${fmtINR(s.values[i])}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
      {labels.map((l, i) =>
        i % every === 0 || i === labels.length - 1 ? (
          <text key={l + i} x={padL + i * step} y={H - 8} textAnchor="middle" className="axis">{l}</text>
        ) : null
      )}
    </svg>
  );
}

// Tiny trend line for KPI cards.
export function Sparkline({ values, color = '#3b5bdb' }) {
  const W = 120;
  const H = 42;
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? W / (values.length - 1) : 0;
  const pts = values.map((v, i) => [i * step, H - 4 - (v / max) * (H - 8)]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="120" height="42" aria-hidden="true" className="spark">
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" pathLength="1" className="line-draw" />
    </svg>
  );
}

// Horizontal bars for ranking lists, such as customers by amount.
export function HBarList({ items, color = '#3b5bdb', formatValue = fmtINR, empty = 'Abhi data nahi hai.' }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="hbar-list">
      {items.map((it, i) => (
        <div key={it.label} className="hbar-row" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="hbar-meta">
            <span className="hbar-name" title={it.label}>{it.label}</span>
            <span className="hbar-value">{formatValue(it.value)}</span>
          </div>
          <div className="hbar-track">
            <div className="hbar-fill" style={{ width: `${(it.value / max) * 100}%`, background: color, animationDelay: `${i * 60}ms` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Donut chart with a legend. Parts: [{ label, value, color }].
export function Donut({ parts, centerLabel, centerValue }) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  const R = 52;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" width="150" height="150" aria-label="donut chart">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#eef1f8" strokeWidth="14" />
        {total > 0 &&
          parts.map((p) => {
            const len = (p.value / total) * C;
            const el = (
              <circle key={p.label} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="14"
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
                transform="rotate(-90 70 70)" className="donut-seg" />
            );
            offset += len;
            return el;
          })}
        <text x="70" y="68" textAnchor="middle" className="donut-center-value">{centerValue}</text>
        <text x="70" y="85" textAnchor="middle" className="donut-center-label">{centerLabel}</text>
      </svg>
      <ul className="legend">
        {parts.map((p) => (
          <li key={p.label}>
            <span className="swatch" style={{ background: p.color }} />
            {p.label} <strong>{fmtNum(p.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
