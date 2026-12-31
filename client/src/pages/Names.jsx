import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

// 99 Names of Allah — flip flashcards only. No test, no study mode, no locks.

function toArabicNumeral(n) {
  const map = { 0: '٠', 1: '١', 2: '٢', 3: '٣', 4: '٤', 5: '٥', 6: '٦', 7: '٧', 8: '٨', 9: '٩' };
  return String(n).split('').map((d) => map[d] || d).join('');
}

export default function Names() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [flat, setFlat] = useState([]);
  const [groupIdx, setGroupIdx] = useState(0);
  const [cardPos, setCardPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/names/deck').then((d) => {
      setGroups(d.groups);
      setFlat(d.groups.flatMap((g) => g.items.map((it) => ({ ...it, groupNumber: g.n, groupName: g.name }))));
    }).catch((e) => setError(e.message));
  }, []);

  const activeGroup = groups[groupIdx];
  const groupItems = activeGroup ? flat.filter((f) => f.groupNumber === activeGroup.n) : [];
  const cur = groupItems[cardPos];

  if (groups.length === 0) return <div className="spinner" />;

  function flip() { if (cur) setFlipped((f) => !f); }
  function go(delta) {
    if (!groupItems.length) return;
    setFlipped(false);
    setCardPos((p) => (p + delta + groupItems.length) % groupItems.length);
  }

  return (
    <div className="names-deck">
      <div className="deck-top">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🌟 Names of Allah</h2>
        <span className="pill">{flat.length} flashcards</span>
      </div>

      {error && <div className="alert error" style={{ margin: 12 }}>{error}</div>}

      {/* Group pills — all unlocked (no locks) */}
      <div className="deck-groups">
        {groups.map((g, i) => (
          <button key={g.n} className={`deck-group-pill ${i === groupIdx ? 'active' : ''}`}
            onClick={() => { setGroupIdx(i); setCardPos(0); setFlipped(false); }}>
            {g.name}
          </button>
        ))}
      </div>

      {cur ? (
        <>
          <div className="deck-stage" onClick={flip}>
            <div className="deck-shadow" />
            <div className={`deck-card ${flipped ? 'flipped' : ''}`}>
              <div className={`deck-face deck-front dg${activeGroup.n}`}>
                <span className="deck-num">{toArabicNumeral(activeGroup.n * 11 - 11 + cardPos + 1)} / ٩٩</span>
                <div className="deck-dots">✦ · · · · · · · · ✦</div>
                <div className="deck-arabic">{cur.arabic}</div>
                <div className="deck-divider" />
                <div className="deck-translit">{cur.transliteration}</div>
                <div className="deck-dots" style={{ marginTop: 16 }}>✦ · · · · · · · · ✦</div>
              </div>
              <div className={`deck-face deck-back ${'dg' + activeGroup.n + 'b'}`}>
                <div className="deck-meaning">{cur.english_meaning}</div>
                {cur.explanation && <div className="deck-expl">{cur.explanation}</div>}
                <div className="deck-hint">Tap to flip back</div>
              </div>
            </div>
          </div>
          <div className="deck-nav">
            <button className="btn secondary" onClick={() => go(-1)}>◀</button>
            <span className="pos">{cardPos + 1} / {groupItems.length} · {activeGroup.name}</span>
            <button className="btn secondary" onClick={() => go(1)}>▶</button>
          </div>
          {!flipped && <div className="deck-hint center">Tap the card to flip 👆</div>}
        </>
      ) : <div className="spinner" />}
    </div>
  );
}
