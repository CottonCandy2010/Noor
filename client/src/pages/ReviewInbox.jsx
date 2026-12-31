import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

function audioURL(g) { return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`; }

export default function ReviewInbox() {
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [idx, setIdx] = useState(0);
  const [showAr, setShowAr] = useState(false);
  const [played, setPlayed] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [verse, setVerse] = useState(null);
  const [cur, setCur] = useState(null);

  async function load() {
    setError('');
    try {
      const d = await api.get('/lesson/review/inbox');
      setCards(d.cards || []);
      setDone(false);
      setIdx(0);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (cards[idx]) {
      setCur(cards[idx]);
      setShowAr(false);
      setPlayed(false);
      api.get(`/content/surah/${cards[idx].number}`).then((s) => {
        setVerse(s.verses[cards[idx].ayah_index] || null);
      }).catch(() => setVerse(null));
    }
  }, [cards, idx]);

  function play() {
    if (!verse) return;
    const a = new Audio(audioURL(verse.globalNumber));
    a.onerror = () => {};
    a.play().then(() => setPlayed(true)).catch(() => {});
  }

  async function rate(quality) {
    if (!cur || !verse) return;
    await api.post('/lesson/review/answer', { surahId: cur.surah_id, ayahIndex: cur.ayah_index, quality }).catch(() => {});
    setPlayed(false);
    if (idx + 1 >= cards.length) { setDone(true); return; }
    setIdx((i) => i + 1);
  }

  if (error) return <div className="alert error" style={{ margin: 16 }}>{error}</div>;

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>📬 Review Inbox</h2>
        <span className="pill">{cards.length} due</span>
      </div>
      <div style={{ padding: '6px 16px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>
        Your daily review — {cards.length} cards your forgetting-curve says are due today. Fast & focused.
      </div>

      {done ? (
        <div className="card done-screen" style={{ margin: 20 }}>
          <div className="burst">✅</div>
          <h2>Review done!</h2>
          <p className="ar-done">+10 XP</p>
          <button className="btn" onClick={() => navigate('/app')}>Back to home</button>
        </div>
      ) : !cur ? (
        <div className="card center" style={{ margin: 20 }}>
          <div style={{ fontSize: 40 }}>🌱</div>
          <p style={{ fontWeight: 800 }}>Nothing due today!</p>
          <p className="muted" style={{ fontSize: 13 }}>Complete a surah to start building your review schedule.</p>
        </div>
      ) : (
        <div className="q-area">
          <div className="progress" style={{ height: 10, marginBottom: 12 }}>
            <i style={{ width: `${(idx / cards.length) * 100}%` }} />
          </div>
          <div className="q-kicker">Review {idx + 1} of {cards.length} · {cur.name}</div>
          <div className="ayah-box" style={{ cursor: 'pointer' }} onClick={play}>
            <button className="audio" onClick={(e) => { e.stopPropagation(); play(); }}>🔊</button>
            {showAr && verse ? (
              <div className="ayah-ar">{verse.arabic}</div>
            ) : (
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 20, padding: '24px 0' }}>Recite this ayah from memory…</div>
            )}
            {verse?.transliteration && showAr && <div className="ayah-tr">{verse.transliteration}</div>}
            {verse?.translation && showAr && <div className="en" style={{ fontWeight: 700, marginTop: 6 }}>{verse.translation}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
            <button className="btn secondary" onClick={() => setShowAr((s) => !s)}>{showAr ? 'Hide answer' : 'Reveal answer'}</button>
            <button className="btn secondary" onClick={play}>🔊 Hear</button>
          </div>
          <div className="q-prompt" style={{ textAlign: 'center', marginTop: 20 }}>How did it go?</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
            <button className="btn secondary" onClick={() => rate(2)}>😅 Struggled</button>
            <button className="btn" onClick={() => rate(5)}>✅ Got it</button>
          </div>
        </div>
      )}
    </div>
  );
}
