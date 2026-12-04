import { useState } from 'react';

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Month grid; days that have entries get a dot.
export default function Calendar({ activeDays }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const active = new Set(activeDays);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const today = new Date();
  const todayKey = today.toLocaleDateString('en-CA');
  const monthName = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  function shift(n) {
    setCursor(new Date(year, month + n, 1));
  }

  return (
    <div className="calendar">
      <div className="cal-head">
        <strong>{monthName}</strong>
        <div className="cal-nav">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
          <button type="button" onClick={() => shift(1)} aria-label="Next month">›</button>
        </div>
      </div>
      <div className="cal-grid">
        {WEEK.map((w) => <span key={w} className="cal-week">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={'e' + i} />;
          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const isToday = key === todayKey;
          const hasEntry = active.has(key);
          return (
            <span key={key} className={`cal-day${isToday ? ' today' : ''}`} title={hasEntry ? 'Has entries' : ''}>
              {d}
              {hasEntry && <i className="cal-dot" />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
