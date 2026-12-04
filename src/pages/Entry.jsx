import { useState } from 'react';
import { extractEntry, saveEntry } from '../api.js';

// Flow: write instruction -> preview -> Save or Cancel.
export default function Entry() {
  const [instruction, setInstruction] = useState('');
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  async function handlePreview(e) {
    e.preventDefault();
    if (!instruction.trim()) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const data = await extractEntry(instruction.trim());
      setPreview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    setBusy(true);
    setError(null);
    try {
      const res = await saveEntry(preview.entry);
      setMessage(res.message || 'Saved to sheet.');
      setPreview(null);
      setInstruction('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    setPreview(null);
    setMessage('Cancelled. Nothing was saved.');
  }

  return (
    <section>
      <h1>New Entry</h1>
      <p className="muted">Type what happened, e.g. "ABC Industries ne 50000 rupaye payment kiye, UPI se, ref UPI123"</p>

      <form onSubmit={handlePreview} className="card">
        <textarea
          rows={4}
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Hindi, English ya Hinglish me likho"
          disabled={busy}
        />
        <button type="submit" disabled={busy || !instruction.trim()}>
          {busy && !preview ? 'Reading...' : 'Preview'}
        </button>
      </form>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert ok">{message}</div>}

      {preview && (
        <div className="card">
          <h2>Preview (abhi save nahi hua)</h2>
          <dl className="kv">
            <dt>Sheet</dt><dd>{preview.entry.sheet_hint}</dd>
            <dt>Document</dt><dd>{preview.entry.document_type || '-'}</dd>
            {Object.entries(preview.entry.fields || {}).map(([k, v]) => (
              <div key={k} className="kv-row">
                <dt>{k}</dt><dd>{v === null || v === '' ? '-' : String(v)}</dd>
              </div>
            ))}
          </dl>
          {preview.entry.possible_duplicate && (
            <div className="alert warn">Ye entry duplicate lag rahi hai. Save nahi hogi.</div>
          )}
          <div className="actions">
            <button onClick={handleSave} disabled={busy || preview.entry.possible_duplicate}>Save</button>
            <button className="secondary" onClick={handleCancel} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
