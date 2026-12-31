import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WUDHU_STEPS, SALAH_STEPS } from '../data/worship.js';
import { Link } from 'react-router-dom';

export default function NamazWorld() {
  const navigate = useNavigate();
  const [module, setModule] = useState('hub');

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🕌 Follow-Along Prayer</h2>
        <span className="pill">No quiz · just guidance</span>
      </div>

      {module === 'hub' && <Hub onSelect={setModule} />}
      {module === 'wudhu' && <FollowAlong title="Wudhu" steps={WUDHU_STEPS} onBack={() => setModule('hub')} closing={true} />}
      {module === 'salah' && <FollowAlong title="Salah — One Rak'ah" steps={SALAH_STEPS} onBack={() => setModule('hub')} closing={false} />}
    </div>
  );
}

function Hub({ onSelect }) {
  const navigate = useNavigate();
  return (
    <div style={{ padding: 16 }}>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <button className="world w-mem" onClick={() => onSelect('wudhu')} style={{ minHeight: 140 }}>
          <div className="wic">🚿</div><h3>Wudhu</h3><p>8 steps · purify for prayer</p>
        </button>
        <button className="world w-sal" onClick={() => onSelect('salah')} style={{ minHeight: 140 }}>
          <div className="wic">🕌</div><h3>Salah</h3><p>12 steps · follow along a rak'ah</p>
        </button>
      </div>
      <Link className="world w-sto" to="/app/duas" style={{ textDecoration: 'none', minHeight: 120, marginTop: 12, width: '100%', display: 'block' }}>
        <div className="wic">🤲</div><h3>Duas</h3><p>Daily duas, adhkar &amp; the prophets' prayers</p>
      </Link>
      <div className="card center mt">
        <p className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
          🚿 Wudhu → 🕌 Salah → 🤲 Duas — your daily companion.
        </p>
      </div>
      <div className="center mt"><button className="btn secondary" onClick={() => navigate('/app/namaz')}>📅 Prayer times</button></div>
    </div>
  );
}

// A reusable follow-along step viewer.
export function FollowAlong({ title, steps, onBack, closing }) {
  const [idx, setIdx] = useState(0);
  const [counts, setCounts] = useState(() => steps.map((s) => 0));
  const [showWhy, setShowWhy] = useState(false);
  const [finished, setFinished] = useState(false);
  const step = steps[idx];
  const isLast = idx === steps.length - 1;

  function tick() {
    setCounts((c) => c.map((v, i) => (i === idx ? Math.min(step.count, v + 1) : v)));
  }
  const countDone = counts[idx] >= (step.count || 1);

  if (finished) {
    const last = steps[steps.length - 1];
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">🌟</div>
        <h2>{title} complete</h2>
        {last?.closingDua && (
          <>
            <div className="arabic" style={{ fontSize: 26, margin: '14px 0 6px', color: 'var(--emerald-deep)' }}>
              أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ
            </div>
            <p className="muted" style={{ fontSize: 13 }}>Say this after every wudhu</p>
          </>
        )}
        <button className="btn" onClick={onBack}>Back to Namaaz</button>
      </div>
    );
  }

  return (
    <div className="q-area">
      <div className="progress" style={{ height: 8, marginBottom: 14 }}>
        <i style={{ width: `${(idx / steps.length) * 100}%` }} />
      </div>
      <div className="muted" style={{ fontSize: 12, fontWeight: 800, marginBottom: 12 }}>{idx + 1} of {steps.length} · follow along</div>

      <div className="ayah-box" style={{ padding: '26px 18px' }}>
        <div style={{ fontSize: 64, lineHeight: 1 }}>{step.emoji}</div>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 700, fontSize: 22, marginTop: 10 }}>{step.name}</div>
        {step.ar && <div className="arabic" style={{ fontSize: 24, marginTop: 8, color: 'var(--emerald-deep)' }}>{step.ar}</div>}
        {step.tl && <div className="ayah-tr">{step.tl}</div>}
        <div className="en" style={{ fontWeight: 600, marginTop: 8, color: 'var(--ink-medium)' }}>{step.desc}</div>

        {step.onceBadge && (
          <div className="badge-pill badge-pending" style={{ marginTop: 10, background: '#FBF0D9', color: 'var(--gold-deep)' }}>{step.onceBadge}</div>
        )}

        {step.count > 0 && (
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14 }}>
            {Array.from({ length: step.count }).map((_, i) => (
              <button key={i} onClick={tick} style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid var(--sand-line)', background: i < counts[idx] ? 'var(--emerald)' : 'var(--card)', fontSize: 16, cursor: 'pointer' }}>
                {i < counts[idx] ? '✓' : ''}
              </button>
            ))}
          </div>
        )}
      </div>

      {step.why && (
        <div className="q-prompt" style={{ fontSize: 14, cursor: 'pointer', marginTop: 12 }} onClick={() => setShowWhy((s) => !s)}>
          💡 Why? {showWhy ? '▲' : '▼'}
        </div>
      )}
      {showWhy && step.why && (
        <div className="card" style={{ marginTop: 8, background: 'var(--emerald-soft)' }}>
          <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6, color: 'var(--emerald-deep)' }}>{step.why}</p>
        </div>
      )}
      {step.dua && (
        <div className="card mt" style={{ background: 'var(--gold-soft)' }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--gold-deep)' }}>{step.dua}</p>
        </div>
      )}
      {step.banner && (
        <div className="card mt" style={{ borderLeft: '4px solid var(--gold)', background: 'var(--card)' }}>
          <p style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.6 }}>🔄 Repeat steps 3–8 for each rak'ah<br />
            <span className="muted" style={{ fontWeight: 600 }}>Fajr = 2 · Dhuhr = 4 · Asr = 4 · Maghrib = 3 · Isha = 4</span>
          </p>
        </div>
      )}

      <div className="lesson-foot" style={{ position: 'static', padding: '16px 0 0', background: 'transparent', border: 'none' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn secondary" style={{ flex: 1 }} onClick={() => setCounts((c) => c.map((v, i) => (i === idx ? 0 : v)))}>↺ Reset</button>
          <button className="btn" style={{ flex: 1 }} onClick={() => isLast ? setFinished(true) : setIdx((i) => i + 1)}>
            {isLast ? 'Finish ✓' : 'Next step →'}
          </button>
        </div>
      </div>
    </div>
  );
}
