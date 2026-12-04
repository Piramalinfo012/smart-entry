import { toNumber, dayKey } from './format.js';

function sumOf(rows, key) {
  return rows.reduce((acc, r) => acc + toNumber(r[key]), 0);
}

// Sum a numeric column grouped by a text column; sorted high to low.
function groupSum(rows, groupKey, valueKey) {
  const map = new Map();
  rows.forEach((r) => {
    const name = String(r[groupKey] || '').trim();
    if (!name) return;
    map.set(name, (map.get(name) || 0) + toNumber(r[valueKey]));
  });
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function countBy(rows, keyFn) {
  const map = new Map();
  rows.forEach((r) => {
    const k = keyFn(r);
    map.set(k, (map.get(k) || 0) + 1);
  });
  return [...map.entries()].map(([label, value]) => ({ label, value }));
}

export function buildAnalytics(data, days = 14) {
  const sales = data.sales || [];
  const payments = data.payments || [];
  const customers = data.customers || [];
  const log = data.log || [];

  // Entries saved per local day for the last N days.
  const today = new Date();
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    series.push({
      key: d.toLocaleDateString('en-CA'),
      label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      value: 0,
    });
  }
  const index = new Map(series.map((s, i) => [s.key, i]));
  log.forEach((r) => {
    if (r.Status !== 'saved') return;
    const k = dayKey(r.Timestamp);
    if (index.has(k)) series[index.get(k)].value++;
  });

  const statusCounts = countBy(log, (r) => r.Status || 'unknown');

  return {
    totalEntries: sales.length + payments.length + customers.length,
    totalSales: sumOf(sales, 'Total Amount'),
    totalReceived: sumOf(payments, 'Amount Received'),
    savedCount: log.filter((r) => r.Status === 'saved').length,
    issueCount: log.filter((r) => r.Status && r.Status !== 'saved').length,
    series,
    entriesBySheet: [
      { label: 'Sales', value: sales.length },
      { label: 'Payments', value: payments.length },
      { label: 'Customers', value: customers.length },
    ],
    receivedByCustomer: groupSum(payments, 'Customer', 'Amount Received').slice(0, 8),
    salesByCustomer: groupSum(sales, 'Customer', 'Total Amount').slice(0, 8),
    statusCounts,
  };
}
