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
  if (d.payment_amount ?? d.total_amount) parts.push(fmtINR(toNumber(d.payment_amount ?? d.total_amount)));
  if (d.product) parts.push(d.product);
  if (d.quantity) parts.push(`${d.quantity} qty`);
  if (d.payment_mode) parts.push(d.payment_mode);
  if (d.transaction_ref) parts.push(`ref ${d.transaction_ref}`);
  if (!parts.length && d['Customer Name']) parts.push(d['Customer Name']);
  return parts.length ? parts.join(' · ') : '—';
}

export function fmtTime(value) {
  const d = new Date(value);
  if (isNaN(d)) return String(value ?? '');
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
