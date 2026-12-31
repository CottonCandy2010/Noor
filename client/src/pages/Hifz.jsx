import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import ListenFollow from '../components/ListenFollow.jsx';

// Scroll-driven gradient background for the Hifz map (desert -> green -> summit).
function useScrollingTerrain() {
  useEffect(() => {
    const apply = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      // Warm sand at top (start) -> deep teal at bottom (summit).
      const g =
        'linear-gradient(180deg,' +
        '#F5E6C8 0%,' +
        '#E8F0D8 25%,' +
        '#D4E8D0 50%,' +
        '#C0D4C8 75%,' +
        '#A8C4B8 100%' +
        ')';
      const el = document.getElementById('hifz-terrain');
      if (el) {
        el.style.backgroundImage = g;
        el.style.backgroundSize = '100% 300%';
        el.style.backgroundPosition = `0% ${pct}%`;
      }
    };
    window.addEventListener('scroll', apply);
    apply();
    return () => window.removeEventListener('scroll', apply);
  }, []);
}

const CONF = [
  { level: 0, dot: '⚪', label: 'Not started', cls: 'none' },
  { level: 1, dot: '🔴', label: 'Shaky', cls: 'shaky' },
  { level: 2, dot: '🟡', label: 'Okay', cls: 'okay' },
  { level: 3, dot: '🟢', label: 'Confident', cls: 'confident' },
];

// Milestone landmark nodes on the Hifz path (surah number -> label).
const LANDMARKS = {
  114: { emoji: '🌱', label: 'Your journey begins' },
  98: { emoji: '🌙', label: 'First steps complete' },
  78: { emoji: '🕌', label: 'Halfway through Juz Amma' },
  67: { emoji: '⭐', label: 'Juz Amma complete!' },
  1: { emoji: '🏆', label: 'The summit' },
};
const HELP_TEXT =
  'Tap a surah to open it. Tap its coloured circle to set how confident you are — ⚪ not started → 🔴 shaky → 🟡 okay → 🟢 confident. Confident means cold recitation, and you still revise it weekly.';

export default function Hifz() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('hifz'); // hifz | listen | follow
  const [surahs, setSurahs] = useState([]);
  const [progress, setProgress] = useState([]);
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [toast, setToast] = useState('');
  useScrollingTerrain();

  useEffect(() => {
    api.get('/content/surahs?order=hifz').then((d) => setSurahs(d.surahs)).catch((e) => setError(e.message));
    api.get('/progress/surah').then((d) => setProgress(d.progress)).catch(() => {});
  }, []);

  const progMap = {};
  progress.forEach((p) => (progMap[p.surah_id] = p));

  function showLockToast(s, prev) {
    const name = prev?.english_name || 'An-Nās';
    setToast(`Complete ${name} first to unlock this 🔒`);
    setTimeout(() => setToast(''), 2600);
  }

  if (user && user.role !== 'kid') return <Navigate to="/parent" replace />;

  async function cycle(s) {
    const cur = progMap[s.number]?.confidence ?? 0;
    const next = (cur + 1) % 4;
    setProgress((prev) => {
      const exists = prev.some((p) => p.surah_id === s.number);
      return exists ? prev.map((p) => (p.surah_id === s.number ? { ...p, confidence: next } : p)) : [...prev, { surah_id: s.number, confidence: next }];
    });
    try { await api.post('/progress/surah/confidence', { surahId: s.number }); const d = await api.get('/progress/surah'); setProgress(d.progress); } catch (_) {}
  }

  const count = (lvl) => surahs.filter((s) => (progMap[s.number]?.confidence ?? 0) === lvl).length;

  return (
    <div>
      <div className="subhead">
        <Link to="/app" className="back">‹</Link>
        <h2>📖 Memorise</h2>
        <span className="pill">{tab === 'hifz' ? `${count(3)} confident` : 'listen'}</span>
        {tab === 'hifz' && <button className="info-btn" title="How it works" onClick={() => setShowHelp((s) => !s)}>ⓘ</button>}
      </div>

      {/* Memorise sub-tabs: Hifz path | Full Surah Listening | Listen & Follow */}
      <div className="deck-modebar">
        <button className={`deck-mode ${tab === 'hifz' ? 'active' : ''}`} style={{ fontSize: 13 }} onClick={() => setTab('hifz')}>🗺️ Hifz Path</button>
        <button className={`deck-mode ${tab === 'listen' ? 'active' : ''}`} style={{ fontSize: 13 }} onClick={() => setTab('listen')}>🎧 Full Surah Listening</button>
        <button className={`deck-mode ${tab === 'follow' ? 'active' : ''}`} style={{ fontSize: 13 }} onClick={() => setTab('follow')}>🎤 Listen &amp; Follow</button>
      </div>

      {showHelp && <div className="alert info" style={{ margin: '10px 16px' }}>{HELP_TEXT}</div>}
      {error && <div className="alert error" style={{ margin: 12 }}>{error}</div>}

      {tab === 'hifz' ? (
        <div className="hifz-map-wrap">
          {/* scrolling terrain background */}
          <div id="hifz-terrain" className="hifz-terrain" />
          <div style={{ display: 'flex', gap: 8, padding: '8px 16px 2px', flexWrap: 'wrap', position: 'relative' }}>
            {CONF.slice(1).map((c) => (
              <span key={c.level} className="stat-pill">{c.dot} {c.label} · {count(c.level)}</span>
            ))}
          </div>
          <div className="duo-path">
            {toast && <div className="hifz-toast">{toast}</div>}
            {surahs.map((s, i) => {
              const conf = progMap[s.number]?.confidence ?? 0;
              const c = CONF[conf];
              const prevConfident = i === 0 || (progMap[surahs[i - 1].number]?.confidence ?? 0) >= 3;
              const unlocked = conf > 0 || prevConfident;
              const done = conf >= 3;
              const isCurrent = unlocked && !done;
              const landmark = LANDMARKS[s.number];
              return (
                <div key={s.number} className="duo-node-wrap center">
                  <div
                    className={`duo-node ${done ? 'done' : isCurrent ? 'current' : 'locked'}`}
                    onClick={() => {
                      if (!unlocked) {
                        showLockToast(s, progMap[surahs[i - 1]?.number]);
                        return;
                      }
                      navigate(`/app/hifz/${s.number}`);
                    }}
                  >
                    {done ? (
                      <span className="duo-star">⭐</span>
                    ) : isCurrent ? (
                      <span className="duo-ar">{s.arabic}</span>
                    ) : (
                      <span className="duo-lock">🔒</span>
                    )}
                    <span className="duo-num">{s.number}</span>
                  </div>
                  {/* landmark badge — only on the current active node */}
                  {isCurrent && landmark && <span className="duo-lm-badge">{landmark.emoji}</span>}
                  {/* surah name + ayah count below, with inline status dot */}
                  <div className="duo-meta">
                    <div className="duo-name-row">
                      <span className={`duo-dot ${c.cls}`} />
                      <div className="duo-name">{s.english_name}</div>
                    </div>
                    <div className="duo-ayahs">{s.verses} ayahs</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : tab === 'listen' ? (
        <SurahListening surahs={surahs} onOpen={(n) => navigate(`/app/hifz/${n}`)} />
      ) : (
        <ListenFollow surahs={surahs} onBack={() => {}} />
      )}
    </div>
  );
}

// Full Surah Listening — a list of all surahs with a sequential whole-surah player.
function SurahListening({ surahs, onOpen }) {
  const [playing, setPlaying] = useState(null); // surah number being played
  const [verses, setVerses] = useState([]);
  const [ayahIdx, setAyahIdx] = useState(0);
  const audioRef = useRef(null);

  async function playSurah(num) {
    stop();
    setPlaying(num);
    setAyahIdx(0);
    try {
      const d = await api.get(`/content/surah/${num}`);
      setVerses(d.verses || []);
    } catch (_) { setVerses([]); }
  }

  useEffect(() => {
    if (!verses.length || playing == null) return;
    const v = verses[ayahIdx];
    if (!v) { stop(); return; }
    const a = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${v.globalNumber}.mp3`);
    audioRef.current = a;
    a.onended = () => { if (ayahIdx + 1 < verses.length) setAyahIdx((i) => i + 1); else stop(); };
    a.onerror = () => setPlaying(null);
    a.play().catch(() => setPlaying(null));
    return () => a.pause();
  }, [verses, ayahIdx, playing]);

  function stop() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setPlaying(null); setVerses([]); setAyahIdx(0);
  }

  return (
    <div>
      <p style={{ padding: '8px 16px 4px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700, lineHeight: 1.5 }}>
        Listen to any surah end-to-end (Mishary Alafasy). Tap ▶ to play the full surah.
      </p>

      {playing != null && verses[ayahIdx] && (
        <div className="mini-player" style={{ position: 'sticky', top: 50, bottom: 'auto', margin: '6px 12px', width: 'auto', maxWidth: 'none' }}>
          <div className="mini-thumb">🎧</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>Surah {playing} · ayah {ayahIdx + 1}/{verses.length}</div>
            <div className="arabic" style={{ fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{verses[ayahIdx].arabic}</div>
          </div>
          <button className="icon-btn" style={{ width: 34, height: 34, fontSize: 16 }} onClick={stop}>⏹</button>
        </div>
      )}

      <div className="list">
        {surahs.map((s) => (
          <div key={s.number} className="row" style={{ cursor: 'pointer' }} onClick={() => onOpen(s.number)}>
            <button className="audio" style={{ position: 'static', flex: '0 0 auto', background: 'var(--emerald-soft)' }}
              onClick={(e) => { e.stopPropagation(); playing === s.number ? stop() : playSurah(s.number); }}>
              {playing === s.number ? '⏹' : '▶'}
            </button>
            <span className="arabic" style={{ fontSize: '1.2rem', width: 48 }}>{s.arabic}</span>
            <div className="grow">
              <strong>{s.number}. {s.english_name}</strong>
              <div className="badge">{s.verses} verses · Juz {s.juz}</div>
            </div>
            <span className="badge">🎧</span>
          </div>
        ))}
      </div>
    </div>
  );
}
