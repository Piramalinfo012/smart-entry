import { fmtINR, fmtNum } from '../lib/format.js';

// Vertical bar chart drawn in SVG. Bars grow in with a staggered animation.
export function BarChart({ data, color = '#7c5cff', formatValue = fmtNum, height = 220 }) {
  const W = 640;
  const H = height;
  const padTop = 24;
  const padBottom = 36;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = W / Math.max(1, data.length);
  const barW = Math.min(44, slot * 0.6);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="bar chart">
      <defs>
        <linearGradient id="barGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1="0"
          x2={W}
          y1={H - padBottom - f * (H - padBottom - padTop)}
          y2={H - padBottom - f * (H - padBottom - padTop)}
          stroke="rgba(255,255,255,0.06)"
        />
      ))}
      {data.map((d, i) => {
        const h = (d.value / max) * (H - padBottom - padTop);
        const x = i * slot + (slot - barW) / 2;
        const y = H - padBottom - h;
        return (
          <g key={d.label + i}>
            <rect
              className="bar-grow"
              x={x}
              y={y}
              width={barW}
              height={Math.max(h, d.value > 0 ? 3 : 0)}
              rx="8"
              fill="url(#barGrad)"
              style={{ animationDelay: `${i * 45}ms` }}
            >
              <title>{`${d.label}: ${formatValue(d.value)}`}</title>
            </rect>
            <text x={x + barW / 2} y={y - 8} textAnchor="middle" className="bar-value">
              {d.value ? formatValue(d.value) : ''}
            </text>
            <text x={x + barW / 2} y={H - 12} textAnchor="middle" className="bar-label">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Horizontal bars for ranking lists, such as customers by amount.
export function HBarList({ items, color = '#22d3ee', formatValue = fmtINR, empty = 'Abhi data nahi hai.' }) {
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
            <div
              className="hbar-fill"
              style={{ width: `${(it.value / max) * 100}%`, background: `linear-gradient(90deg, ${color}, ${color}88)`, animationDelay: `${i * 60}ms` }}
            />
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
        <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="16" />
        {total > 0 &&
          parts.map((p) => {
            const len = (p.value / total) * C;
            const el = (
              <circle
                key={p.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={p.color}
                strokeWidth="16"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 70 70)"
                className="donut-seg"
              />
            );
            offset += len;
            return el;
          })}
        <text x="70" y="66" textAnchor="middle" className="donut-center-value">{centerValue}</text>
        <text x="70" y="84" textAnchor="middle" className="donut-center-label">{centerLabel}</text>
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
