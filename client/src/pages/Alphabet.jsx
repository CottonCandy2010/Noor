import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LETTERS, HARAKAT, GROUP_COLOR, snakePos } from '../data/alphabet.js';

const PROG_KEY = 'noor-alphabet';

function loadProg() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROG_KEY) || '[]');
    // Guard against the old object format ({id: stage}) left by the previous version.
    return Array.isArray(raw) ? raw : [];
  } catch (_) { return []; }
}
function saveProg(p) { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (_) {} }

// Speak Arabic text using the device's text-to-speech (a real voice if available).
// Called ONLY from direct click handlers (browsers block speech not from a user gesture).
let voiceCache = null;
function getArabicVoice() {
  if (voiceCache) return voiceCache;
  const voices = window.speechSynthesis?.getVoices() || [];
  voiceCache = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar')) || null;
  return voiceCache;
}
function speak(text) {
  try {
    if (!window.speechSynthesis) { console.error('Speech not supported'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = getArabicVoice();
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    else u.lang = 'ar';
    u.rate = 0.8;
    u.onerror = (e) => console.error('Speech error:', e);
    window.speechSynthesis.speak(u);
  } catch (e) {
    console.error('Speech blocked/failed:', e);
  }
}

export default function Alphabet() {
  const navigate = useNavigate();
  const [prog, setProg] = useState(loadProg); // array of learned letter ids
  const [view, setView] = useState('galaxy'); // galaxy | letter | harakat | done
  const [letterId, setLetterId] = useState(null);
  const [gameOpen, setGameOpen] = useState(false);
  const [harakatIdx, setHarakatIdx] = useState(0);
  const [justComplete, setJustComplete] = useState(false);

  useEffect(() => {
    // Chrome loads voices asynchronously — prime the cache.
    const load = () => { getArabicVoice(); };
    load();
    window.speechSynthesis?.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', load);
  }, []);

  const learned = new Set(Array.isArray(prog) ? prog : []);
  const learnedCount = learned.size;
  const isComplete = learnedCount === LETTERS.length;

  function learn(id) {
    const p = [...new Set([...prog, id])];
    setProg(p); saveProg(p);
    // Every 5 letters learned → open the mini game.
    if (p.length % 5 === 0 && p.length < LETTERS.length) {
      setGameOpen(true);
    }
    if (p.length === LETTERS.length) {
      setJustComplete(true);
      setView('done');
    }
  }

  // A letter is unlocked if it's the first, or the previous is learned.
  function unlocked(l) {
    if (l.id === 1) return true;
    const prev = LETTERS.find((x) => x.id === l.id - 1);
    return learned.has(prev.id);
  }
  // "current" = first unlocked-not-learned letter.
  const current = LETTERS.find((l) => unlocked(l) && !learned.has(l.id)) || null;

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🌙 Arabic Letters</h2>
        <span className="pill">{learnedCount} done · {LETTERS.length - learnedCount} to go</span>
      </div>

      {view === 'galaxy' && (
        <Galaxy letters={LETTERS} learned={learned} unlocked={unlocked} current={current?.id}
          isComplete={isComplete}
          onPick={(id) => { setLetterId(id); setView('letter'); }}
          onGame={() => setGameOpen(true)}
          onHarakat={() => { setHarakatIdx(0); setView('harakat'); }} />
      )}

      {view === 'letter' && letterId && (
        <LetterScreen letter={LETTERS.find((l) => l.id === letterId)} learned={learned.has(letterId)}
          onLearn={() => learn(letterId)}
          onNext={() => { const n = LETTERS.find((l) => l.id === letterId + 1); if (n) setLetterId(n.id); }}
          onPrev={() => { const p = LETTERS.find((l) => l.id === letterId - 1); if (p) setLetterId(p.id); }}
          onBack={() => setView('galaxy')} />
      )}

      {gameOpen && <ListenPick learnedIds={prog} onClose={() => setGameOpen(false)} />}

      {view === 'harakat' && <HarakatView idx={harakatIdx} setIdx={setHarakatIdx} onDone={() => { setJustComplete(true); setView('done'); }} onBack={() => setView('galaxy')} />}

      {view === 'done' && <DoneScreen onReplay={() => setView('galaxy')} onHarakat={() => { setHarakatIdx(0); setView('harakat'); }} />}
    </div>
  );
}

// ---- Alphabet grid: clean minimal layout — large letter circles, no line ----
function Galaxy({ letters, learned, unlocked, current, onPick, onGame, isComplete, onHarakat }) {
  return (
    <div>
      <p style={{ padding: '10px 16px 4px', fontSize: 13, color: 'var(--muted)', fontWeight: 700, lineHeight: 1.5 }}>
        Tap a circle · Hear it · Say it 🌙
      </p>

      <div className="alphabet-grid">
        {letters.map((l) => {
          const isLearned = learned.has(l.id);
          const isUnlocked = unlocked(l);
          const isCurrent = current === l.id;
          return (
            <button
              key={l.id}
              onClick={() => isUnlocked && onPick(l.id)}
              className={`alphabet-node ${isCurrent ? 'galaxy-pulse' : ''} ${isLearned ? 'done' : isUnlocked ? 'unlocked' : 'locked'}`}
              aria-label={l.name}
              title={l.name}
            >
              {l.ar}
            </button>
          );
        })}
      </div>

      <div className="snake-caption">Tap a letter to hear it — complete all 29 to finish the path 🌙</div>

      {/* Below the path — game + harakat side by side on desktop */}
      <div className="below-crescent">
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40 }}>🎵</div>
          <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 17 }}>Quick Game</div>
          <p className="muted" style={{ fontSize: 13, fontWeight: 700, margin: '4px 0 10px' }}>Listen &amp; tap the letter you hear</p>
          {learned.size > 0 ? (
            <button className="btn" style={{ fontSize: 14 }} onClick={onGame}>Play now →</button>
          ) : (
            <p className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Learn 5 letters to unlock</p>
          )}
        </div>

        <div className="card">
          <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 17, marginBottom: 10 }}>🔤 Vowel Marks</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {HARAKAT.map((h) => (
              <button key={h.name} className="harakat-mini" onClick={() => onHarakat()}>
                <span style={{ fontFamily: "'Scheherazade New',serif", fontSize: 30 }}>{h.ex}</span>
                <span style={{ fontSize: 11, fontWeight: 800 }}>{h.name}</span>
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 12, fontWeight: 700, marginTop: 8 }}>The short vowels that make Arabic readable</p>
        </div>
      </div>
    </div>
  );
}

// ---- Letter screen: See · Hear · Say ----
function LetterScreen({ letter, learned, onLearn, onNext, onPrev, onBack }) {
  const [heard, setHeard] = useState(false);
  const color = GROUP_COLOR[letter.group] || '#0F8F6B';

  function hearFull() {
    speak(`${letter.arName}. ${letter.arName}. ${letter.foundAr}`);
    setHeard(true);
  }
  function hearSound() {
    speak(letter.arName);
    setHeard(true);
  }

  return (
    <div className="q-area center" style={{ paddingTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
        <button className="btn secondary" style={{ fontSize: 13, padding: '8px 12px' }} onClick={onPrev}>←</button>
        <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{letter.name}</span>
        <button className="btn secondary" style={{ fontSize: 13, padding: '8px 12px' }} onClick={onNext}>→</button>
      </div>

      {/* Big letter circle */}
      <div style={{ width: 140, height: 140, margin: '18px auto 12px', borderRadius: '50%', background: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 72, fontFamily: "'Scheherazade New',serif", boxShadow: `0 10px 30px -8px ${color}66` }}>
        {learned ? '⭐' : letter.ar}
      </div>

      <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 28 }}>{letter.name}</div>
      <div style={{ color: 'var(--gold-deep)', fontWeight: 700, fontSize: 16, marginTop: 4 }}>{letter.sound}</div>

      {/* Big audio button */}
      <button onClick={hearFull} style={{ width: 120, height: 120, borderRadius: '50%', border: 'none', background: 'var(--emerald-deep)', color: '#fff', fontSize: 40, cursor: 'pointer', margin: '22px auto', display: 'grid', placeItems: 'center', boxShadow: '0 8px 24px -6px rgba(10,110,82,.6)' }}>🔊</button>
      <button className="btn secondary" style={{ fontSize: 13, padding: '8px 16px', margin: '-10px auto 12px' }} onClick={hearSound}>🔤 Sound only</button>

      {/* Word example */}
      <div className="card" style={{ background: 'var(--gold-soft)', maxWidth: 320, margin: '0 auto' }}>
        <div className="muted" style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .5 }}>Found in:</div>
        <div
          style={{ fontFamily: "'Scheherazade New',serif", fontSize: 36, textAlign: 'center', margin: '6px 0' }}
          dangerouslySetInnerHTML={{ __html: letter.foundAr.replace(letter.ar, `<span class="found-glow">${letter.ar}</span>`) }}
        />
        <div className="center" style={{ fontWeight: 700 }}>{letter.foundTl} — {letter.foundEn}</div>
      </div>

      {/* Got it — only after hearing at least once */}
      {learned ? (
        <div className="alert success" style={{ maxWidth: 300, margin: '16px auto 0' }}>⭐ {letter.name} — learned!</div>
      ) : (
        <button className="btn" disabled={!heard} style={{ width: '100%', maxWidth: 320, margin: '18px auto 0', fontSize: 17, opacity: heard ? 1 : 0.5 }} onClick={onLearn}>
          {heard ? 'Got it ✓' : '🔊 Hear it first, then tap'}
        </button>
      )}

      {learned && (
        <button className="btn secondary" style={{ marginTop: 10 }} onClick={onBack}>← Back to letters</button>
      )}
    </div>
  );
}

// ---- Listen & Pick game (every 5 letters) ----
function ListenPick({ learnedIds, onClose }) {
  const [rounds, setRounds] = useState([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(false);
  const pool = LETTERS.filter((l) => learnedIds.includes(l.id));

  useEffect(() => {
    // 5 rounds; last one uses the most-recently-learned letter so they end on a win.
    const targetIds = [...new Set([...pool.map((l) => l.id).sort(() => Math.random() - 0.5).slice(0, 4), learnedIds[learnedIds.length - 1]])].slice(0, 5);
    const r = targetIds.map((id) => {
      const target = LETTERS.find((l) => l.id === id);
      const others = LETTERS.filter((l) => l.id !== id).sort(() => Math.random() - 0.5).slice(0, 3);
      return { target, options: [...others, target].sort(() => Math.random() - 0.5) };
    });
    setRounds(r);
  }, []);

  function playRound() {
    if (rounds[idx]) speak(rounds[idx].target.arName);
  }
  function pick(opt) {
    if (picked) return;
    setPicked(opt);
    if (idx + 1 >= rounds.length) setTimeout(() => setDone(true), 700);
  }
  function nextRound() {
    setPicked(null); setIdx((i) => i + 1);
  }

  if (done) {
    return (
      <div className="game-overlay">
        <div className="card done-screen" style={{ margin: 20 }}>
          <div className="burst">🌟</div>
          <h2>Keep going!</h2>
          <p className="muted">You've learned {learnedIds.length} letters!</p>
          <button className="btn" onClick={onClose}>Back to letters</button>
        </div>
      </div>
    );
  }
  const round = rounds[idx];
  if (!round) return null;

  return (
    <div className="game-overlay">
      <div className="card" style={{ margin: 16, padding: 20 }}>
        <div className="q-kicker" style={{ color: 'var(--emerald-deep)' }}>🎵 Quick game · listen &amp; tap</div>
        <div className="center">
          <button onClick={playRound} style={{ width: 100, height: 100, borderRadius: '50%', border: 'none', background: 'var(--emerald-deep)', color: '#fff', fontSize: 36, cursor: 'pointer', margin: '14px auto', display: 'grid', placeItems: 'center' }}>🔊</button>
          <div className="muted" style={{ fontWeight: 700, fontSize: 14 }}>Tap to hear — then tap the letter</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
          {round.options.map((o, i) => (
            <button key={i} className={`letter-opt ${picked ? (o.id === round.target.id ? 'correct' : o.id === picked ? 'wrong' : 'dim') : ''}`}
              onClick={() => pick(o.id)} style={{ width: '100%', height: 84 }}>
              {o.ar}
            </button>
          ))}
        </div>
        {picked && (
          <div className="center mt">
            {picked === round.target.id ? <div className="alert success">✨ That's right!</div> : <div className="alert error">It was {round.target.name}</div>}
            {idx + 1 < rounds.length && <button className="btn" onClick={nextRound}>Next ▶</button>}
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Harakat (3 vowel cards) ----
function HarakatView({ idx, setIdx, onDone, onBack }) {
  const h = HARAKAT[idx];
  function hear() { speak(h.arName); }
  return (
    <div className="q-area center">
      <div className="q-kicker" style={{ color: 'var(--gold-deep)' }}>🔤 Vowel mark {idx + 1} of {HARAKAT.length}</div>
      <div style={{ width: 140, height: 140, margin: '18px auto 12px', borderRadius: '50%', background: '#0A6E52', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 72, fontFamily: "'Scheherazade New',serif" }}>{h.ex}</div>
      <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 28 }}>{h.name}</div>
      <div style={{ color: 'var(--gold-deep)', fontWeight: 700, fontSize: 16, marginTop: 4 }}>{h.sound}</div>
      <button onClick={hear} style={{ width: 110, height: 110, borderRadius: '50%', border: 'none', background: 'var(--emerald-deep)', color: '#fff', fontSize: 36, cursor: 'pointer', margin: '20px auto', display: 'grid', placeItems: 'center' }}>🔊</button>
      <div className="card" style={{ background: 'var(--gold-soft)', maxWidth: 320, margin: '0 auto' }}>
        <div style={{ fontFamily: "'Scheherazade New',serif", fontSize: 40, textAlign: 'center' }}>{h.example}</div>
        <div className="center muted" style={{ fontSize: 13, fontWeight: 700 }}>{h.exampleTl}</div>
      </div>
      <button className="btn" style={{ width: '100%', maxWidth: 320, marginTop: 18 }} onClick={() => idx + 1 >= HARAKAT.length ? onDone() : setIdx(idx + 1)}>
        {idx + 1 >= HARAKAT.length ? 'Finish 🌟' : 'Next ▶'}
      </button>
    </div>
  );
}

// ---- Completion ----
function DoneScreen({ onReplay, onHarakat }) {
  return (
    <div className="card done-screen" style={{ margin: 20 }}>
      <div className="burst">☪️</div>
      <h2>Arabic alphabet complete!</h2>
      <div className="arabic" style={{ fontSize: 24, color: 'var(--emerald-deep)', margin: '10px 0' }}>أَلِف · بَاء · تَاء</div>
      <p className="muted" style={{ fontSize: 14 }}>"Now the words of Allah are open to you."</p>
      <button className="btn gold" style={{ maxWidth: 260, margin: '8px auto' }} onClick={onHarakat}>🔤 Bonus: 3 vowel marks</button>
      <button className="btn secondary" style={{ maxWidth: 260, margin: '8px auto' }} onClick={onReplay}>Back to letters</button>
    </div>
  );
}
