import { summarizeDetails, fmtTime } from '../lib/format.js';

const HIDDEN = new Set(['row_number']);

// Generic table for sheet rows. Shows a readable summary for the log's Details column.
export default function Table({ rows, limit }) {
  if (!rows.length) return <div className="card muted">Abhi koi data nahi hai.</div>;
  const cols = Object.keys(rows[0]).filter((c) => !HIDDEN.has(c) && !c.startsWith('__'));
  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{cols.map((c) => <th key={c}>{c === 'Details' ? 'Summary' : c}</th>)}</tr>
        </thead>
        <tbody>
          {shown.map((r, i) => (
            <tr key={i} style={{ animationDelay: `${i * 40}ms` }}>
              {cols.map((c) => (
                <td key={c}>
                  {c === 'Details' ? summarizeDetails(r[c]) : c === 'Timestamp' ? fmtTime(r[c]) : String(r[c] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
