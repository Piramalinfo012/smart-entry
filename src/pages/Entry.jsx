import { useEffect, useRef, useState } from 'react';
import { extractEntry, saveEntry } from '../api.js';
import { shrinkImage } from '../lib/image.js';

const EXAMPLES = [
  'ABC Industries ne 50000 rupaye payment kiye, UPI se, ref UPI123',
  'Aaj ABC Industries ka 5000 litre LDO supply hua, rate 65 rupaye',
  'Ram Traders se 500 kg wheat kharida, rate 25, total 12500, bill no 88',
  'Aaj bijli ka bill 8500 rupaye diya, category bijli',
  'Aaj 120 bag atta bana, stock me 40 bag bacha',
];

const LANGS = [
  { code: 'en-IN', label: 'English / Hinglish' },
  { code: 'hi-IN', label: 'हिंदी' },
];

const SpeechRecognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export default function Entry() {
  const [instruction, setInstruction] = useState('');
  const [image, setImage] = useState(null); // { base64, mime, preview }
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState('en-IN');
  const recRef = useRef(null);
  const fileRef = useRef(null);

  // Stop the mic if the user leaves the page.
  useEffect(() => () => recRef.current && recRef.current.stop(), []);

  function toggleListening() {
    if (listening) {
      recRef.current && recRef.current.stop();
      return;
    }
    if (!SpeechRecognition) {
      setError('Ye browser voice input support nahi karta. Chrome ya Edge use karo.');
      return;
    }
    setError(null);
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = true;
    const base = instruction.trim();
    rec.onresult = (e) => {
      let text = '';
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      setInstruction((base + ' ' + text).trim());
    };
    rec.onerror = (e) => {
      if (e.error !== 'no-speech' && e.error !== 'aborted') setError('Mic error: ' + e.error + '. Mic permission check karo.');
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function handleFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      setImage(await shrinkImage(file));
      setPreview(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePreview(e) {
    e.preventDefault();
    if (!instruction.trim() && !image) return;
    if (listening) recRef.current && recRef.current.stop();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const data = await extractEntry(instruction.trim(), image);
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
      setImage(null);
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

  const canPreview = (instruction.trim() || image) && !busy;

  return (
    <section className="page">
      <h1>New Entry</h1>
      <p className="lead">Raise Mill ki entry bolkar, likhkar ya bill ki photo lekar banao. Pehle preview dikhega, save uske baad hi hoga.</p>

      <form onSubmit={handlePreview} className="card">
        <div className="input-head">
          <div className="lang-switch" role="group" aria-label="Voice language">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                className={lang === l.code ? 'active' : ''}
                onClick={() => setLang(l.code)}
                disabled={listening}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder={listening ? 'Bolo... sun raha hoon' : 'Jaise: Ram Traders se 500 kg wheat kharida, rate 25...'}
          disabled={busy}
        />

        <div className="action-row">
          <button
            type="button"
            className={`pill-btn ${listening ? 'recording' : ''}`}
            onClick={toggleListening}
            disabled={busy}
          >
            <span className="mic-dot" /> {listening ? 'Rok do' : 'Bolkar likho'}
          </button>
          <button type="button" className="pill-btn" onClick={() => fileRef.current && fileRef.current.click()} disabled={busy}>
            📷 Bill ki photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            hidden
          />
        </div>

        {image && (
          <div className="photo-row">
            <img src={image.preview} alt="Bill preview" className="photo-thumb" />
            <div>
              <strong>Photo select ho gayi</strong>
              <p className="muted small">Entry isi se banegi. Text bhi likh sakte ho extra detail ke liye.</p>
              <button type="button" className="secondary" onClick={() => setImage(null)} disabled={busy}>Hatao</button>
            </div>
          </div>
        )}

        <div className="chips-row">
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" className="secondary chip-btn" onClick={() => setInstruction(ex)} disabled={busy}>
              {ex.length > 34 ? ex.slice(0, 34) + '…' : ex}
            </button>
          ))}
        </div>

        <button type="submit" disabled={!canPreview}>
          {busy && !preview ? <><span className="spinner" /> Padh raha hoon...</> : 'Preview ✨'}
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
