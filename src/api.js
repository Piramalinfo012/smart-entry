// All calls go to n8n webhooks. Base URL comes from VITE_API_BASE.
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Server returned non-JSON (${res.status})`);
  }
  if (!res.ok || data.error) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

// Sends text instruction to Gemini via n8n; returns a preview (not saved yet).
export function extractEntry(instruction) {
  return request('/smart-entry/extract', {
    method: 'POST',
    body: JSON.stringify({ instruction }),
  });
}

// Saves a confirmed preview to the right sheet tab.
export function saveEntry(entry) {
  return request('/smart-entry/save', {
    method: 'POST',
    body: JSON.stringify({ entry }),
  });
}

// Returns { sales: [], payments: [], customers: [], log: [] }.
export function fetchData() {
  return request('/smart-entry/data', { method: 'GET' });
}
