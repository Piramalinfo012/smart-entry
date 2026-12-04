// Number, date and text helpers shared by the dashboard.

export function toNumber(v) {
  const n = Number(String(v ?? '').replace(/[,₹\s]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function fmtINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

// Local calendar day as YYYY-MM-DD, or null for a bad timestamp.
export function dayKey(value) {
  const d = new Date(value);
  if (isNaN(d)) return null;
  return d.toLocaleDateString('en-CA');
}

export function parseJSON(text) {
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

// Short human summary of a log "Details" JSON string.
export function summarizeDetails(text) {
  const d = parseJSON(text);
  const parts = [];
  if (d.customer) parts.push(d.customer);
  if (d.supplier) parts.push(d.supplier);
  if (d.category) parts.push(d.category);
  if (d.description) parts.push(d.description);
  if (d.payment_amount ?? d.total_amount) parts.push(fmtINR(toNumber(d.payment_amount ?? d.total_amount)));
  if (d.product) parts.push(d.product);
  if (d.produced_qty) parts.push(`${d.produced_qty} produced`);
  if (d.stock_left) parts.push(`stock ${d.stock_left}`);
  if (d.quantity) parts.push(`${d.quantity} qty`);
  if (d.payment_mode) parts.push(d.payment_mode);
  if (d.transaction_ref) parts.push(`ref ${d.transaction_ref}`);
  if (!parts.length && d['Customer Name']) parts.push(d['Customer Name']);
  return parts.length ? parts.join(' · ') : '—';
}

// dd-mm-yyyy hh:mm in local time.
export function fmtTime(value) {
  const d = new Date(value);
  if (isNaN(d)) return String(value ?? '');
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
