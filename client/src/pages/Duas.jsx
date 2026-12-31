import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DUA_FOLDERS } from '../data/duas.js';

const BOOKMARK_KEY = 'noor-my-duas';

export default function Duas() {
  const navigate = useNavigate();
  const [view, setView] = useState('home'); // home | folder | card
  const [folder, setFolder] = useState(null);
  const [dua, setDua] = useState(null);
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]'); } catch (_) { return []; }
  });

  function persistSaved(s) {
    setSaved(s);
    try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(s)); } catch (_) {}
  }
  function toggleSave(d) {
    const key = folder.id + '|' + d.title;
    persistSaved(saved.includes(key) ? saved.filter((k) => k !== key) : [...saved, key]);
  }

  // Today's dua (rotate daily by folder+day).
  const todays = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    const all = DUA_FOLDERS.flatMap((f) => f.duas.map((d) => ({ ...d, folder: f.id })));
    return all[day % all.length];
  }, []);

  // Search results across all folders.
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DUA_FOLDERS.flatMap((f) =>
      f.duas.filter((d) =>
        (d.title + ' ' + d.meaning + ' ' + d.tl + ' ' + d.ar + ' ' + d.source).toLowerCase().includes(q)
      ).map((d) => ({ ...d, folder: f.id, folderName: f.name }))
    );
  }, [query]);

  // A saved dua's full object.
  function savedDua(key) {
    const [fid, title] = key.split('|');
    const f = DUA_FOLDERS.find((x) => x.id === fid);
    const d = f?.duas.find((x) => x.title === title);
    return d ? { ...d, folder: fid, folderName: f.name } : null;
  }

  // ---------- HOME ----------
  if (view === 'home') {
    return (
      <div>
        <div className="subhead"><button className="back" onClick={() => navigate('/app')}>‹</button><h2>🤲 Duas</h2><span className="pill">{DUA_FOLDERS.reduce((a, f) => a + f.duas.length, 0)} duas</span></div>
        <div style={{ padding: '12px 16px' }}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="🔍 Search duas… (e.g. sleep, exam, travel)"
            style={{ width: '100%', padding: '13px 14px', borderRadius: 14, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)', fontWeight: 700, fontSize: 15 }} />
        </div>

        {query ? (
          <div style={{ padding: '0 16px' }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Results ({results.length})</div>
            {results.map((d, i) => (
              <div key={i} className="row" style={{ cursor: 'pointer' }} onClick={() => { setDua(d); setView('card'); setFolder(null); }}>
                <div className="grow"><strong>{d.emoji} {d.title}</strong><div className="badge">{d.folderName} · {d.source}</div></div>
                <span>›</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Today's dua */}
            <div className="q-area" style={{ paddingTop: 4 }}>
              <div className="q-kicker" style={{ color: 'var(--gold-deep)' }}>✨ Today's Dua</div>
              <div className="card" style={{ background: 'var(--gold-soft)', border: '1.5px solid var(--gold)' }} onClick={() => { setDua(todays); setView('card'); setFolder(null); }}>
                <strong>{todays.emoji} {todays.title}</strong>
                <div className="arabic" style={{ fontSize: 22, margin: '10px 0 6px' }}>{todays.ar}</div>
                <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>“{todays.meaning}”</div>
              </div>
            </div>

            {/* Saved */}
            {saved.length > 0 && (
              <div style={{ padding: '4px 16px' }}>
                <div className="q-kicker" style={{ color: 'var(--emerald-deep)' }}>📌 My Duas</div>
                {saved.map((k, i) => { const d = savedDua(k); return d && (
                  <div key={i} className="row" style={{ cursor: 'pointer' }} onClick={() => { setDua(d); setView('card'); setFolder(null); }}>
                    <div className="grow"><strong>{d.emoji} {d.title}</strong></div><span>›</span>
                  </div> ); })}
              </div>
            )}

            {/* Folders */}
            <div style={{ padding: '4px 16px' }}>
              <div className="q-kicker" style={{ color: 'var(--ink-light)' }}>📂 Folders</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {DUA_FOLDERS.map((f) => (
                  <button key={f.id} className="card" style={{ textAlign: 'left', cursor: 'pointer', border: `1.5px solid ${f.color}66`, background: `${f.color}22`, fontFamily: "'Nunito', sans-serif" }}
                    onClick={() => { setFolder(f); setView('folder'); }}>
                    <div style={{ fontSize: 36 }}>{f.emoji}</div>
                    <strong style={{ display: 'block', marginTop: 8, fontFamily: "'Baloo 2', cursive" }}>{f.name}</strong>
                    <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{f.duas.length} duas</div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ---------- FOLDER ----------
  if (view === 'folder' && folder) {
    return (
      <div>
        <div className="subhead"><button className="back" onClick={() => setView('home')}>‹</button><h2>{folder.emoji} {folder.name}</h2><span className="pill">{folder.duas.length} duas</span></div>
        <p style={{ padding: '6px 16px 10px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>{folder.subtitle}</p>
        <div className="list">
          {folder.duas.map((d, i) => (
            <div key={i} className="row" style={{ cursor: 'pointer' }} onClick={() => { setDua(d); setView('card'); }}>
              <div className="grow">
                <strong>{i + 1}. {d.emoji} {d.title}</strong>
                <div className="arabic" style={{ fontSize: 16, marginTop: 4 }}>{d.ar}</div>
              </div>
              <span>›</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------- CARD ----------
  if (view === 'card' && dua) {
    const key = (dua.folder || '') + '|' + dua.title;
    const isSaved = saved.includes(key);
    return (
      <div>
        <div className="subhead"><button className="back" onClick={() => { setView(folder && dua.folder === folder.id ? 'folder' : 'home'); setFolder(null); }}>✕</button><h2>{dua.title}</h2></div>
        <div className="q-area">
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40 }}>{dua.emoji}</div>
            <div className="arabic" style={{ fontSize: 32, margin: '16px 0 10px', lineHeight: 1.9 }}>{dua.ar}</div>
            <div className="ayah-tr">{dua.tl}</div>
            <div style={{ height: 1, background: 'var(--sand-line)', margin: '16px 0' }} />
            <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.5 }}>“{dua.meaning}”</p>
            <div style={{ height: 1, background: 'var(--sand-line)', margin: '16px 0' }} />
            <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>🕐 When: {dua.when}</div>
            <div className="muted" style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>📚 Source: {dua.source}</div>
            {dua.note && (
              <div className="card mt" style={{ background: 'var(--gold-soft)', textAlign: 'center' }}>
                <div className="q-kicker" style={{ color: 'var(--gold-deep)' }}>💡 Did you know?</div>
                <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>{dua.note}</p>
              </div>
            )}
            <button className={isSaved ? 'btn gold block mt' : 'btn block mt'} onClick={() => toggleSave(dua)}>
              {isSaved ? '📌 Saved to My Duas' : '🔖 Save to My Duas'}
            </button>
            <button className="btn secondary block mt" onClick={() => setView('home')}>Back to all duas</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
