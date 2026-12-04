import { useState } from 'react';
import { extractEntry, saveEntry } from '../api.js';

const EXAMPLES = [
  'ABC Industries ne 50000 rupaye payment kiye, UPI se, ref UPI123',
  'Aaj ABC Industries ka 5000 litre LDO supply hua, rate 65 rupaye',
];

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
    <section className="page">
      <h1>New Entry</h1>
      <p className="lead">Hindi, English ya Hinglish me likho. Pehle preview dikhega, save uske baad hi hoga.</p>

      <form onSubmit={handlePreview} className="card">
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Jaise: ABC Industries ne 50000 rupaye payment kiye, UPI se..."
          disabled={busy}
        />
        <div className="chips-row">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="secondary chip-btn"
              onClick={() => setInstruction(ex)}
              disabled={busy}
            >
              {ex.length > 36 ? ex.slice(0, 36) + '…' : ex}
            </button>
          ))}
        </div>
        <button type="submit" disabled={busy || !instruction.trim()}>
          {busy && !preview ? <><span className="spinner" /> Reading...</> : 'Preview ✨'}
        </button>
      </form>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert ok">{message}</div>}

      {preview && (
        <div className="card">
          <div className="preview-head">
            <h2 style={{ margin: 0 }}>Preview</h2>
            <span className="chip">Abhi save nahi hua</span>
          </div>
          <dl className="kv">
            <div className="kv-row"><dt>Sheet</dt><dd>{preview.entry.sheet_hint}</dd></div>
            <div className="kv-row"><dt>Document</dt><dd>{preview.entry.document_type || '-'}</dd></div>
            {Object.entries(preview.entry.fields || {}).map(([k, v]) => (
              <div key={k} className="kv-row">
                <dt>{k.replace(/_/g, ' ')}</dt>
                <dd>{v === null || v === '' ? '-' : String(v)}</dd>
              </div>
            ))}
          </dl>
          {preview.entry.possible_duplicate && (
            <div className="alert warn">Ye entry duplicate lag rahi hai. Save nahi hogi.</div>
          )}
          <div className="actions">
            <button onClick={handleSave} disabled={busy || preview.entry.possible_duplicate}>
              {busy ? <><span className="spinner" /> Saving...</> : 'Save to sheet'}
            </button>
            <button className="secondary" onClick={handleCancel} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
