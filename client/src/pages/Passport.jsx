import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { Avatar } from '../components/Avatar.jsx';

// XP localStorage key (the app writes/reads XP here).
const XP_KEY = 'noor-xp';
const SEEN_KEY = 'noor-passport-seen';

// Six Hajj Journey travel classes by XP threshold.
const CLASSES = [
  { name: 'Economy', emoji: '✈️', threshold: 0, color: '#E8E0D0', text: '#3D3A33', quote: 'Every journey begins with a single step — bismillah.' },
  { name: 'Premium Economy', emoji: '🌙', threshold: 500, color: '#C8E8E0', text: '#123F35', quote: 'The Green Dome of Madinah calls to the traveller.' },
  { name: 'Business Class', emoji: '🕌', threshold: 1500, color: '#C0CCE8', text: '#1A2A4A', quote: 'The Haram of Makkah — a heart at peace.' },
  { name: 'First Class', emoji: '⭐', threshold: 3000, color: '#F0E0A8', text: '#4A3A05', quote: 'On the plains of Arafat, prayers rise like stars.' },
  { name: 'Private Jet', emoji: '💎', threshold: 6000, color: '#B8E0C8', text: '#0F3A24', quote: 'Circling the Kaabah — the very heart of the world.' },
  { name: 'Ambassador', emoji: '✨', threshold: 10000, color: '#FBF0D9', text: '#5B3D05', quote: 'You carry the light of this journey everywhere you go.' },
];

// Stamp landmarks per class (80x80 rounded squares).
const STAMPS = [
  { name: 'Economy', emoji: '✈️', landmark: 'Departure', color: '#E8E0D0' },
  { name: 'Premium Economy', emoji: '💚', landmark: 'Green Dome', color: '#C8E8E0' },
  { name: 'Business Class', emoji: '🕌', landmark: 'Haram', color: '#C0CCE8' },
  { name: 'First Class', emoji: '🏔️', landmark: 'Arafat', color: '#F0E0A8' },
  { name: 'Private Jet', emoji: '☪️', landmark: 'Kaabah', color: '#B8E0C8' },
  { name: 'Ambassador', emoji: '✨', landmark: 'Journey Complete', color: '#FBF0D9', shimmer: true },
];

function readXp() {
  try {
    const v = localStorage.getItem(XP_KEY);
    if (v != null) return Math.max(0, parseInt(v, 10) || 0);
  } catch (_) {}
  return null;
}

export default function Passport() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [xp, setXp] = useState(readXp() ?? user?.total_xp ?? 0);
  const [celebrate, setCelebrate] = useState(null); // class index being celebrated
  const [howOpen, setHowOpen] = useState(false);

  // Derive the current class index.
  const idx = CLASSES.reduce((acc, c, i) => (xp >= c.threshold ? i : acc), 0);
  const current = CLASSES[idx];
  const next = CLASSES[idx + 1] || null;

  // Progress toward the next class.
  const pct = next ? Math.min(100, Math.round(((xp - current.threshold) / (next.threshold - current.threshold)) * 100)) : 100;
  const toGo = next ? Math.max(0, next.threshold - xp) : 0;

  // Real-time XP: listen to localStorage + poll from server's total_xp.
  useEffect(() => {
    function sync() {
      const v = readXp();
      if (v != null) setXp(v);
    }
    // Listen for other tabs / external writes to noor-xp.
    window.addEventListener('storage', sync);
    // Also reflect the server's XP whenever the user object refreshes.
    if (user?.total_xp != null) {
      try { localStorage.setItem(XP_KEY, String(user.total_xp)); } catch (_) {}
      setXp(user.total_xp);
    }
    // Poll every 5s so XP changes elsewhere update the passport live.
    const t = setInterval(() => {
      if (user?.total_xp != null) setXp(user.total_xp);
      sync();
    }, 5000);
    return () => { window.removeEventListener('storage', sync); clearInterval(t); };
  }, [user?.total_xp]);

  // Detect a newly reached class → celebration overlay.
  useEffect(() => {
    if (idx === 0) return; // no celebration for the starting class
    let seen = null;
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (_) { seen = null; }
    if (seen !== idx) {
      setCelebrate(idx);
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(idx)); } catch (_) {}
    }
  }, [idx]);

  const issued = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="passport hajj">
      <div className="passport-head">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🛂 Hajj Journey</h2>
        <span className="pill">⭐ {xp.toLocaleString()} XP</span>
      </div>

      {/* Cover card */}
      <div className="passport-cover">
        <div className="av"><Avatar user={user} size={72} /></div>
        <div className="pname">{user?.username || 'Traveller'}</div>
        <div className="pclass">
          <span className="pclass-emoji" style={{ background: current.color, color: current.text }}>{current.emoji}</span>
          <span>{current.name}</span>
        </div>

        {next ? (
          <>
            <div className="pprogress-track"><div className="pprogress-fill" style={{ width: `${pct}%` }} /></div>
            <div className="ptogo">⭐ {toGo.toLocaleString()} XP to {next.name} {next.emoji}</div>
          </>
        ) : (
          <div className="ptogo ambassador-done">✨ Top class reached — Ma sha Allah!</div>
        )}
        <div className="issued">Issued: {issued}</div>
      </div>

      {/* Stamp slots */}
      <div className="hajj-stamps">
        {STAMPS.map((s, i) => {
          const earned = xp >= CLASSES[i].threshold;
          return (
            <div key={s.name} className={`hajj-stamp ${earned ? 'earned' : 'locked'} ${s.shimmer ? 'shimmer' : ''}`} style={earned ? { background: s.color } : {}}>
              {earned ? (
                <>
                  <span className="hs-emoji">{s.emoji}</span>
                  <span className="hs-name">{s.name}</span>
                  <span className="hs-landmark">{s.landmark}</span>
                </>
              ) : (
                <span className="hs-lock">🔒</span>
              )}
            </div>
          );
        })}
      </div>

      {/* How to earn XP */}
      <div className="how-to-earn">
        <button className="hte-toggle" onClick={() => setHowOpen((o) => !o)}>
          How to earn XP {howOpen ? '▲' : '▼'}
        </button>
        {howOpen && (
          <ul className="hte-list">
            <li>📖 Complete a surah stage in Memorise</li>
            <li>🎯 Master a surah (stage 5) for a big bonus</li>
            <li>⚡ Quick Quest — a fast daily challenge</li>
            <li>🔥 Daily challenge & streak bonuses</li>
            <li>📬 Review your due ayahs each day</li>
            <li>🎧 Listen mode, quizzes and lessons</li>
          </ul>
        )}
      </div>

      {/* Upgrade celebration */}
      {celebrate != null && (
        <div className="upgrade-overlay" onClick={() => setCelebrate(null)}>
          <div className="upgrade-particles" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="gold-particle" style={{ left: `${(i * 43) % 100}%`, animationDelay: `${(i % 9) * 0.3}s` }} />
            ))}
          </div>
          <div className="upgrade-card">
            <div className="up-stamp" style={{ background: CLASSES[celebrate].color, color: CLASSES[celebrate].text }}>
              {STAMPS[celebrate].emoji}
            </div>
            <div className="up-title">New class unlocked!</div>
            <div className="up-class">
              {CLASSES[celebrate].emoji} {CLASSES[celebrate].name}
            </div>
            <div className="up-quote">“{CLASSES[celebrate].quote}”</div>
            <div className="up-actions">
              <button className="btn gold" onClick={() => setCelebrate(null)}>📖 View passport</button>
              <button className="btn secondary" onClick={() => { setCelebrate(null); navigate('/app/hifz'); }}>⭐ Keep learning</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
