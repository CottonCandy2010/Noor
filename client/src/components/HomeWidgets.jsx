import { useEffect, useState } from 'react';
import { api } from '../api.js';

export function DuaOfTheDay() {
  const [dua, setDua] = useState(null);
  const [learned, setLearned] = useState(false);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    api.get('/lifestyle/dua').then((d) => { setDua(d.dua); setLearned(d.learned); }).catch(() => {});
  }, []);

  async function learn() {
    if (learned || !dua) return;
    try {
      const d = await api.post('/lifestyle/dua/learn', { duaId: dua.id });
      setLearned(true);
      setXp(d.total_xp);
    } catch (_) {}
  }

  if (!dua) return null;
  return (
    <div className="card" style={{ background: 'linear-gradient(165deg,var(--card),var(--gold-soft))', border: '1.5px solid var(--gold-soft)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <strong>🤲 Du'ā of the Day</strong>
        <span className="badge-pill badge-pending" style={{ marginLeft: 'auto', fontSize: 10 }}>{dua.title}</span>
      </div>
      <div className="arabic center" style={{ fontSize: 24, margin: '12px 0 6px' }}>{dua.arabic}</div>
      <div className="center" style={{ fontWeight: 700, fontSize: 14 }}>{dua.transliteration}</div>
      <p className="muted center" style={{ fontSize: 13, margin: '6px 0 0' }}>{dua.meaning}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Source: {dua.source}</span>
        <button className="btn secondary" style={{ marginLeft: 'auto', padding: '8px 14px', fontSize: 13 }} onClick={learn} disabled={learned}>
          {learned ? 'Learned ✓ +5 XP' : 'I learned this · +5 XP'}
        </button>
      </div>
    </div>
  );
}

export function HijriWidget() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/lifestyle/hijri').then(setData).catch(() => {});
  }, []);
  if (!data) return null;
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <strong>📅 Today</strong>
        <span className="badge-pill badge-done" style={{ marginLeft: 'auto' }}>
          {data.hijri.day} {data.hijri.month} {data.hijri.year} AH
        </span>
      </div>
      <p className="muted" style={{ fontSize: 13, margin: '8px 0' }}>{data.gregorian.date} {data.gregorian.month.en} {data.gregorian.year}</p>
      {data.upcoming.length > 0 && (
        <div style={{ borderTop: '1px dashed var(--sand-line)', paddingTop: 10 }}>
          <div className="muted" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 }}>
            Coming up
          </div>
          {data.upcoming.map((e, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 4 }}>
              <span>{e.emoji}</span>
              <span style={{ fontWeight: 700, flex: 1 }}>{e.name}</span>
              {e.soon && <span className="badge-pill badge-done">{e.inDays}d</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function KidHomework() {
  const [homework, setHomework] = useState([]);
  const [xp, setXp] = useState(0);
  useEffect(() => {
    api.get('/progress/homework').then((d) => setHomework(d.homework)).catch(() => {});
  }, []);
  if (!homework.length) return null;
  async function markDone(h) {
    try {
      const d = await api.post(`/progress/homework/${h.id}/done`, {});
      setXp(d.total_xp);
      setHomework(homework.map((x) => (x.id === h.id ? { ...x, done: true } : x)));
    } catch (_) {}
  }
  return (
    <div className="card">
      <strong>📋 My homework</strong>
      {xp > 0 && <div className="alert success mt">Homework complete! +10 XP (total {xp}) 🎉</div>}
      <div className="list" style={{ padding: 0, marginTop: 8 }}>
        {homework.map((h) => (
          <div key={h.id} className="row" style={{ padding: '10px 12px' }}>
            <div className="grow">
              <strong>{h.title}</strong>
              {h.due_date && <div className="badge">due {h.due_date}</div>}
            </div>
            {h.done ? (
              <span className="badge-pill badge-done">Done ✓</span>
            ) : (
              <button className="btn secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => markDone(h)}>Done</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BadgesRow() {
  const [badges, setBadges] = useState([]);
  useEffect(() => {
    api.get('/gamify/badges').then((d) => setBadges(d.badges)).catch(() => {});
  }, []);
  if (!badges.length) return null;
  return (
    <div className="card">
      <div className="muted" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .5, marginBottom: 8 }}>
        🏅 My badges ({badges.length})
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {badges.map((b) => (
          <span key={b.badge_key} style={{ background: 'var(--gold-soft)', borderRadius: 12, padding: '6px 10px', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 18 }}>{b.emoji}</span>{b.label}
          </span>
        ))}
      </div>
    </div>
  );
}
