import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const STAGE_INFO = [
  { stage: 1, emoji: '🤍', name: 'Discover', xp: 10, pass: 1.0 },
  { stage: 2, emoji: '💛', name: 'Listen & Recognise', xp: 20, pass: 0.8 },
  { stage: 3, emoji: '🧡', name: 'Read & Understand', xp: 30, pass: 0.85 },
  { stage: 4, emoji: '💚', name: 'Build & Produce', xp: 50, pass: 0.9 },
  { stage: 5, emoji: '🖤', name: 'Master & Maintain', xp: 100, pass: 0.95 },
];

function audioURL(globalNumber) {
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalNumber}.mp3`;
}
function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
function splitWords(ar) {
  return ar.split(/\s+/).filter((w) => w.length > 1);
}

export default function Memorise() {
  const { number } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const surahId = Number(number);

  const [surah, setSurah] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState('');
  const [stage, setStage] = useState(0);

  // Discover state
  const [dIdx, setDIdx] = useState(0);
  const [playedAudio, setPlayedAudio] = useState(false);

  // Quiz state
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState(null);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [quizDone, setQuizDone] = useState(false);
  const [phase, setPhase] = useState('loading'); // loading|discover|quiz|done|mastered
  const [hearts, setHearts] = useState(5);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [refilling, setRefilling] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    setPhase('loading');
    Promise.all([
      api.get(`/content/surah/${surahId}`),
      api.get(`/lesson/${surahId}`),
    ]).then(([s, l]) => {
      if (!s || !s.meta || !Array.isArray(s.verses) || !s.verses.length) {
        setError('This surah could not be loaded.');
        setPhase('error');
        return;
      }
      setSurah(s);
      setLesson(l);
      setHearts(l.hearts ?? 5);
      setStage(l.stage || 0);
      if ((l.stage || 0) === 0) setPhase('discover');
      else if ((l.stage || 0) === 5) setPhase('mastered');
      else { buildQuiz(l.stage || 1, s); setPhase('quiz'); }
    }).catch((e) => { setError(e.message); setPhase('error'); });
    return () => { if (audioRef.current) audioRef.current.pause(); };
  }, [surahId]);

  // ---- Question building per stage ----
  function buildQuiz(st, surahData) {
    const qs = buildQuestions(st, surahData || surah);
    setQuestions(qs);
    setQIdx(0); setCorrect(0); setPicked(null); setCombo(0); setFeedback(null); setQuizDone(false);
  }

  function playAyah(i) {
    const v = surah.verses[i];
    if (!v) return;
    if (audioRef.current) audioRef.current.pause();
    const a = new Audio(audioURL(v.globalNumber));
    audioRef.current = a;
    a.onerror = () => {};
    a.play().then(() => setPlayedAudio(true)).catch(() => {});
  }

  // Discover completion.
  function finishDiscover() {
    api.post('/lesson/complete-stage', { surahId, stage: 1, accuracy: 1, xp: STAGE_INFO[0].xp })
      .then(() => { setStage(2); buildQuiz(2); setPhase('quiz'); })
      .catch(() => {});
  }

  // Quiz answer.
  function answer(opt) {
    if (picked) return;
    setPicked(opt);
    const q = questions[qIdx];
    const isRight = opt === q.answer;
    if (isRight) {
      setCorrect((c) => c + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo >= 5) api.post('/progress/earn', { xp: 10 }).catch(() => {});
      setFeedback('✅ Mashā’Allah!');
      // log SM-2 for the ayah (quality 5 = good)
      if (q.ayahIndex != null) api.post('/lesson/answer', { surahId, ayahIndex: q.ayahIndex, quality: 5 }).catch(() => {});
    } else {
      setCombo(0);
      setFeedback(`Not quite. The answer is: ${q.answer}`);
      if (q.ayahIndex != null) api.post('/lesson/answer', { surahId, ayahIndex: q.ayahIndex, quality: 1 }).catch(() => {});
      loseHeart();
    }
  }

  // Lose a heart on a wrong answer. At 0 hearts, the lesson ends immediately.
  async function loseHeart() {
    try {
      const d = await api.post('/hearts/lose', {});
      setHearts(d.hearts);
      setLesson((l) => ({ ...l, hearts: d.hearts }));
      if (d.outOfHearts) {
        setOutOfHearts(true);
      }
    } catch (_) {
      setHearts((h) => Math.max(0, h - 1));
      setLesson((l) => ({ ...l, hearts: Math.max(0, (l?.hearts || 5) - 1) }));
    }
  }

  // Refill hearts by spending XP (350), then resume the lesson.
  async function refillHearts() {
    setRefilling(true);
    try {
      await api.post('/hearts/refill', {});
      const l = await api.get(`/lesson/${surahId}`);
      setHearts(5);
      setLesson((prev) => ({ ...prev, hearts: 5 }));
      setOutOfHearts(false);
      setRefilling(false);
      if (l && l.stage !== undefined) setStage(l.stage || 0);
    } catch (e) {
      setFeedback(e.message);
      setRefilling(false);
    }
  }

  // For build/reverse questions: parent receives the built answer from BuildQuestion.
  function submitBuild(ok, correctVal, ayahIndex) {
    if (picked) return;
    setPicked(ok ? correctVal : builtWrongVal(correctVal));
    if (ok) {
      setCorrect((c) => c + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo >= 5) api.post('/progress/earn', { xp: 10 }).catch(() => {});
      setFeedback('✅ Mashā’Allah!');
    } else {
      setCombo(0);
      setFeedback(`Answer: ${correctVal}`);
      loseHeart();
    }
    if (ayahIndex != null) api.post('/lesson/answer', { surahId, ayahIndex, quality: ok ? 5 : 1 }).catch(() => {});
  }
  function builtWrongVal(correctVal) {
    return '__wrong__' + correctVal;
  }

  // Move next; on finish, evaluate pass.
  function next() {
    if (qIdx + 1 >= questions.length) { finishQuiz(); return; }
    setPicked(null); setFeedback(null); setQIdx((i) => i + 1);
  }

  async function finishQuiz() {
    const accuracy = questions.length ? correct / questions.length : 0;
    const st = stage;
    const info = STAGE_INFO[st - 1];
    setQuizDone(true);
    const passed = accuracy >= info.pass;
    if (passed && st < 5) {
      try {
        const r = await api.post('/lesson/complete-stage', { surahId, stage: st + 1, accuracy, xp: info.xp });
        setLesson((l) => ({ ...l, ...r }));
        setStage(st + 1);
      } catch (_) {}
      setPhase('done'); // show success screen, then continue
    } else if (passed && st === 5) {
      // mastered: gold stamp + mark memorised
      try { await api.post('/lesson/complete-stage', { surahId, stage: 5, accuracy, xp: 100 }); } catch (_) {}
      setPhase('mastered');
    } else {
      setPhase('done'); // failed — show accuracy, allow retry same stage
    }
    setFeedback(null);
  }

  // ---- Render ----
  if (phase === 'loading') return <div className="spinner" />;
  if (phase === 'error') return <div className="alert error" style={{ margin: 16 }}>{error}</div>;
  if (!surah) return <div className="spinner" />;

  const header = () => (
    <div className="subhead">
      <button className="back" onClick={() => navigate('/app/hifz')}>‹</button>
      <h2>{surah.meta.name} <span className="arabic" style={{ fontSize: '1rem' }}>{surah.meta.arabic}</span></h2>
      <span className="pill" style={{ cursor: 'pointer' }} onClick={() => navigate(`/app/hifz/${surahId}/read`)}>📖 Read</span>
    </div>
  );

  const heartsRow = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px' }}>
      <div className="stat hearts">
        {[0,1,2,3,4].map((i) => <span key={i} className={'heart' + (i >= hearts ? ' lost' : '')}>❤️</span>)}
      </div>
      <span className="topbar-spacer" />
      {combo >= 3 && <span className="badge-pill badge-done">Combo x{combo} 🔥</span>}
    </div>
  );

  // ---- STAGE 1: DISCOVER ----
  if (phase === 'discover') {
    const v = surah.verses[dIdx];
    return (
      <div>
        {header()}
        <div className="q-kicker" style={{ padding: '0 16px', color: 'var(--emerald-deep)' }}>
          🤍 Stage 1 · Discover · ayah {dIdx + 1} of {surah.verses.length}
        </div>
        <div className="q-area">
          <div className="ayah-box">
            <button className="audio" style={{ position: 'absolute' }} onClick={() => playAyah(dIdx)}>🔊</button>
            <div className="ayah-ar">{v.arabic}</div>
            {v.transliteration && <div className="ayah-tr">{v.transliteration}</div>}
            {v.translation && <div className="en" style={{ marginTop: 6, fontWeight: 700 }}>{v.translation}</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16 }}>
            <button className="btn secondary" disabled={dIdx === 0} onClick={() => setDIdx((i) => i - 1)}>◀</button>
            <button className="btn secondary" onClick={() => playAyah(dIdx)}>🔊 Hear it</button>
            <button className="btn secondary" disabled={dIdx >= surah.verses.length - 1} onClick={() => setDIdx((i) => i + 1)}>▶</button>
          </div>
          <button
            className="btn block mt"
            disabled={dIdx < surah.verses.length - 1 || !playedAudio}
            onClick={finishDiscover}
            title={!playedAudio ? 'Play the audio at least once' : ''}
          >
            {dIdx < surah.verses.length - 1 ? `Tap through all ${surah.verses.length} ayahs first` : (playedAudio ? 'Complete Discover +10 XP' : 'Play the audio first 🔊')}
          </button>
        </div>
      </div>
    );
  }

  // ---- STAGE 5: MASTERED ----
  if (phase === 'mastered') {
    return (
      <div>
        {header()}
        <div className="confetti-wrap" aria-hidden="true">
          {Array.from({ length: 30 }).map((_, i) => <span key={i} className={`confetti c${i % 6}`} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.2}s` }} />)}
        </div>
        <div className="card done-screen" style={{ margin: 20 }}>
          <div className="burst">🏆</div>
          <h2>Surah Mastered! 🎉</h2>
          <p className="ar-done">{surah.meta.name}</p>

          {/* Hifz certificate */}
          <HifzCertificate
            name={user?.username || 'My Child'}
            surah={surah.meta.name}
            surahNo={surahId}
            date={new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          />

          <div className="reward-row" style={{ marginTop: 16 }}>
            <div className="reward xp"><b>+100</b><span>XP</span></div>
            <div className="reward str"><b>✨</b><span>Gold stamp</span></div>
          </div>
          <button className="btn" onClick={() => navigate('/app/hifz')}>Back to Hifz Map</button>
        </div>
      </div>
    );
  }

  // ---- QUIZ: STAGES 2-5 ----
  if (quizDone) {
    const accuracy = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    const info = STAGE_INFO[stage - 1];
    const passed = accuracy / 100 >= info.pass;
    return (
      <div>
        {header()}
        <div className="card done-screen" style={{ margin: 20 }}>
          <div className="burst">{passed ? '🎉' : '💪'}</div>
          <h2>{passed ? (stage >= 5 ? 'Mastery passed!' : 'Stage passed!') : 'Almost there!'}</h2>
          <p className="ar-done">{accuracy}% · {correct}/{questions.length}</p>
          {passed && stage < 5 && <div className="alert success" style={{ maxWidth: 300, margin: '0 auto 14px' }}>Next stage unlocked!</div>}
          {!passed && <div className="alert error" style={{ maxWidth: 300, margin: '0 auto 14px' }}>You need {Math.round(info.pass * 100)}%+. Let's retry the weak spots.</div>}
          <button className="btn" onClick={() => { if (passed) { setPhase(stage >= 5 ? 'mastered' : 'quiz'); } else buildQuiz(stage); }} style={{ maxWidth: 260, margin: '0 auto' }}>
            {passed ? 'Continue' : '🔄 Retry'}
          </button>
        </div>
      </div>
    );
  }

  const q = questions[qIdx];
  if (!q) return <div className="spinner" />;

  if (outOfHearts) {
    return (
      <div>
        {header()}
        {heartsRow()}
        <div className="game-overlay" style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ margin: 20, padding: 30, textAlign: 'center', maxWidth: 340 }}>
            <div style={{ fontSize: 64 }}>💛</div>
            <h2 style={{ fontFamily: "'Baloo 2',cursive", margin: '12px 0 8px' }}>Out of hearts!</h2>
            <p style={{ color: 'var(--muted)', fontWeight: 600, marginBottom: 24 }}>
              Hearts refill 1 every 30 minutes, or spend XP to refill now.
            </p>
            <button className="btn gold" style={{ width: '100%', marginBottom: 10 }} disabled={refilling} onClick={refillHearts}>
              {refilling ? 'Refilling…' : '⭐ Refill for 350 XP'}
            </button>
            <button className="btn secondary" style={{ width: '100%' }} onClick={() => navigate('/app/hifz')}>Back to home</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {header()}
      {heartsRow()}
      <div className="q-area">
        <div className="progress" style={{ height: 10, marginBottom: 12 }}>
          <i style={{ width: `${(qIdx / questions.length) * 100}%` }} />
        </div>
        <div className="q-kicker">{STAGE_INFO[stage - 1]?.emoji} Stage {stage} · {qIdx + 1} of {questions.length}</div>

        {q.type === 'which-audio' && (
          <>
            <div className="ayah-box" style={{ cursor: 'pointer' }} onClick={() => playAyah(q.ayahIndex)}>
              <button className="audio" onClick={(e) => { e.stopPropagation(); playAyah(q.ayahIndex); }}>🔊</button>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 20, padding: '20px 0 8px' }}>Tap to hear the recitation</div>
              <div className="ayah-tr">Which ayah did you hear?</div>
            </div>
            <div className="options">
              {q.options.map((opt, i) => (
                <button key={i} className={'opt ' + (picked ? (opt === q.answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
                  onClick={() => answer(opt)} disabled={!!picked}>
                  <span className="arabic" style={{ direction: 'rtl', display: 'block', textAlign: 'center', fontSize: 20 }}>{opt}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {q.type === 'meaning-audio' && (
          <>
            <div className="ayah-box" style={{ cursor: 'pointer' }} onClick={() => playAyah(q.ayahIndex)}>
              <button className="audio" onClick={(e) => { e.stopPropagation(); playAyah(q.ayahIndex); }}>🔊</button>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 20, padding: '20px 0 8px' }}>What does this ayah mean?</div>
            </div>
            <div className="options">
              {q.options.map((opt, i) => (
                <button key={i} className={'opt ' + (picked ? (opt === q.answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
                  onClick={() => answer(opt)} disabled={!!picked}>{opt}</button>
              ))}
            </div>
          </>
        )}

        {(q.type === 'fill-blank' || q.type === 'which-meaning' || q.type === 'trans-match' || q.type === 'complete' || q.type === 'which-next') && (
          <>
            <div className="ayah-box">
              <div className="ayah-ar" style={{ fontSize: 26 }}>{q.prompt}</div>
            </div>
            <div className="q-prompt">{q.question}</div>
            <div className="options">
              {q.options.map((opt, i) => (
                <button key={i} className={'opt ' + (picked ? (opt === q.answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
                  onClick={() => answer(opt)} disabled={!!picked}>{opt}</button>
              ))}
            </div>
          </>
        )}

        {q.type === 'spot-mistake' && (
          <>
            <div className="q-prompt">Tap the word that doesn't belong:</div>
            <div className="wordline" style={{ direction: 'rtl' }}>
              {q.words.map((w, i) => (
                <button key={i} className={'wchip ' + (picked ? (i === q.badIndex ? 'active' : '') : '')}
                  onClick={() => answer(i)} disabled={!!picked} style={{ fontSize: 26 }}>
                  {w}
                </button>
              ))}
            </div>
            {picked && <div className="alert info mt">✓ Should be: {q.fix}</div>}
          </>
        )}

        {(q.type === 'build' || q.type === 'reverse') && (
          <BuildQuestion q={q} picked={picked} onAnswer={submitBuild} />
        )}

        {feedback && <div className="alert success mt">{feedback}</div>}
        {picked && (
          <div className="lesson-foot" style={{ position: 'static', padding: 0, background: 'transparent', border: 'none' }}>
            <button className="check" onClick={next}>{qIdx + 1 >= questions.length ? 'Finish' : 'Next'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

// Build-the-ayah question (tap words in order).
function BuildQuestion({ q, picked, onAnswer }) {
  const [built, setBuilt] = useState([]);
  const [bank, setBank] = useState(q.words);
  function tapWord(w, idx) {
    if (picked) return;
    setBuilt((b) => [...b, w]);
    setBank((b) => b.filter((_, i) => i !== idx));
  }
  function check() {
    const ok = built.join(' ') === q.answer;
    onAnswer(ok, q.answer, q.ayahIndex);
  }
  return (
    <div>
      <div className="q-prompt">{q.question}</div>
      <div className="build-line" style={{ minHeight: 50, borderBottom: '2px dashed var(--sand-line)', padding: '8px 2px', display: 'flex', flexWrap: 'wrap', gap: 8, direction: 'rtl' }}>
        {built.map((w, i) => <span key={i} className="chip placed" style={{ background: 'var(--emerald-soft)', border: '1px solid var(--emerald)', padding: '8px 12px', borderRadius: 10, fontSize: 20 }}>{w}</span>)}
      </div>
      <div className="bank" style={{ display: 'flex', flexWrap: 'wrap', gap: 9, justifyContent: 'center', marginTop: 14, direction: 'rtl' }}>
        {bank.map((w, i) => <button key={i} className="chip" style={{ padding: '9px 14px', borderRadius: 12, border: '1.5px solid var(--sand-line)', fontSize: 20 }} onClick={() => tapWord(w, i)}>{w}</button>)}
      </div>
      <button className="check mt" disabled={built.length === 0 || !!picked} onClick={check}>Check</button>
      {picked && <div className="alert success mt">{picked === q.answer ? '✅ Correct!' : `Answer: ${q.answer}`}</div>}
    </div>
  );
}

// Build questions per stage from surah data.
function buildQuestions(stage, surah) {
  const verses = surah.verses;
  const qs = [];
  const enPool = verses.map((v) => v.translation).filter(Boolean);
  const arPool = verses.map((v) => v.arabic).filter(Boolean);

  if (stage === 2) {
    // Listen & Recognise: which-audio + meaning-audio + order
    const targets = shuffle(verses).slice(0, Math.min(6, verses.length));
    targets.forEach((v) => {
      const others = shuffle(arPool.filter((a) => a !== v.arabic)).slice(0, 2);
      qs.push({ type: 'which-audio', ayahIndex: v.numberInSurah - 1, answer: v.arabic, options: shuffle([v.arabic, ...others]) });
      const oEn = shuffle(enPool.filter((e) => e !== v.translation)).slice(0, 2);
      qs.push({ type: 'meaning-audio', ayahIndex: v.numberInSurah - 1, answer: v.translation, options: shuffle([v.translation, ...oEn]) });
    });
  } else if (stage === 3) {
    const targets = shuffle(verses).slice(0, Math.min(6, verses.length));
    targets.forEach((v) => {
      // fill blank: blank middle word
      const words = splitWords(v.arabic);
      if (words.length >= 3) {
        const bi = Math.floor(words.length / 2);
        const missing = words[bi];
        const others = shuffle(words.filter((w) => w !== missing)).slice(0, 2);
        const disp = words.map((w, i) => (i === bi ? '____' : w)).join(' ');
        qs.push({ type: 'fill-blank', ayahIndex: v.numberInSurah - 1, prompt: disp, question: 'Fill the blank', answer: missing, options: shuffle([missing, ...others]) });
      }
      // translation match: english -> arabic
      const oAr = shuffle(arPool.filter((a) => a !== v.arabic)).slice(0, 2);
      qs.push({ type: 'trans-match', ayahIndex: v.numberInSurah - 1, prompt: v.translation, question: 'Which ayah means this?', answer: v.arabic, options: shuffle([v.arabic, ...oAr]) });
    });
    // spot mistake
    const sv = shuffle(verses).find((x) => splitWords(x.arabic).length >= 3);
    if (sv) {
      const words = splitWords(sv.arabic);
      const bi = Math.floor(words.length / 2);
      const fix = words[bi];
      const wrong = shuffle(arPool.flatMap(splitWords).filter((w) => w !== fix)).find(Boolean) || fix;
      const bad = [...words]; bad[bi] = wrong;
      qs.push({ type: 'spot-mistake', ayahIndex: sv.numberInSurah - 1, words: bad, badIndex: bi, fix, answer: bi });
    }
  } else if (stage === 4) {
    const targets = shuffle(verses).slice(0, Math.min(5, verses.length));
    targets.forEach((v) => {
      // build the ayah
      const words = splitWords(v.arabic);
      if (words.length >= 2) {
        qs.push({ type: 'build', ayahIndex: v.numberInSurah - 1, question: `Build: "${v.translation}"`, words: shuffle(words), answer: words.join(' ') });
      }
      // complete the ayah (first half -> pick ending)
      if (words.length >= 4) {
        const mid = Math.floor(words.length / 2);
        const stem = words.slice(0, mid).join(' ');
        const ending = words.slice(mid).join(' ');
        const others = shuffle(verses.filter((x) => x.numberInSurah !== v.numberInSurah)).map((x) => splitWords(x.arabic).slice(mid, mid + (words.length - mid)).join(' ') || x.arabic).slice(0, 2);
        qs.push({ type: 'complete', ayahIndex: v.numberInSurah - 1, prompt: stem, question: 'Complete the ayah', answer: ending, options: shuffle([ending, ...others]) });
      }
      // what comes next
      const idx = verses.findIndex((x) => x.numberInSurah === v.numberInSurah);
      if (idx < verses.length - 1) {
        const nxt = verses[idx + 1];
        const others = shuffle(verses.filter((x) => x.numberInSurah !== nxt.numberInSurah)).slice(0, 2);
        qs.push({ type: 'which-next', ayahIndex: v.numberInSurah - 1, prompt: v.arabic, question: 'What comes next?', answer: nxt.arabic, options: shuffle([nxt.arabic, ...others.map((o) => o.arabic)]) });
      }
    });
    // reverse translation build
    const rv = shuffle(verses).find((x) => splitWords(x.arabic).length >= 2);
    if (rv) {
      qs.push({ type: 'reverse', ayahIndex: rv.numberInSurah - 1, question: `Build the Arabic for: "${rv.translation}"`, words: shuffle(splitWords(rv.arabic)), answer: splitWords(rv.arabic).join(' ') });
    }
  } else {
    // Stage 5 mastery: mix
    const targets = shuffle(verses).slice(0, Math.min(8, verses.length));
    targets.forEach((v) => {
      const kind = ['which-meaning', 'trans-match', 'complete'][qs.length % 3];
      if (kind === 'which-meaning') {
        const oEn = shuffle(enPool.filter((e) => e !== v.translation)).slice(0, 2);
        qs.push({ type: 'which-meaning', ayahIndex: v.numberInSurah - 1, prompt: v.arabic, question: 'What does this mean?', answer: v.translation, options: shuffle([v.translation, ...oEn]) });
      } else if (kind === 'trans-match') {
        const oAr = shuffle(arPool.filter((a) => a !== v.arabic)).slice(0, 2);
        qs.push({ type: 'trans-match', ayahIndex: v.numberInSurah - 1, prompt: v.translation, question: 'Which ayah?', answer: v.arabic, options: shuffle([v.arabic, ...oAr]) });
      } else {
        const words = splitWords(v.arabic);
        if (words.length >= 4) {
          const mid = Math.floor(words.length / 2);
          qs.push({ type: 'complete', ayahIndex: v.numberInSurah - 1, prompt: words.slice(0, mid).join(' '), question: 'Complete the ayah', answer: words.slice(mid).join(' '), options: shuffle([words.slice(mid).join(' '), ...shuffle(arPool.flatMap(splitWords).filter((w) => w !== words[mid])).slice(0, 2)]) });
        } else {
          const oEn = shuffle(enPool.filter((e) => e !== v.translation)).slice(0, 2);
          qs.push({ type: 'which-meaning', ayahIndex: v.numberInSurah - 1, prompt: v.arabic, question: 'What does this mean?', answer: v.translation, options: shuffle([v.translation, ...oEn]) });
        }
      }
    });
    // fill to ~15
    while (qs.length < 15 && verses.length > 1) {
      const v = verses[qs.length % verses.length];
      const oEn = shuffle(enPool.filter((e) => e !== v.translation)).slice(0, 2);
      qs.push({ type: 'which-meaning', ayahIndex: v.numberInSurah - 1, prompt: v.arabic, question: 'What does this mean?', answer: v.translation, options: shuffle([v.translation, ...oEn]) });
    }
    return shuffle(qs).slice(0, 15);
  }
  return shuffle(qs);
}

// ---- Hifz Certificate Generator ----
// A printable certificate awarded when a surah is mastered. The colour is picked
// from the surah number so every surah gets its own festive seal.
const CERT_COLORS = ['#0F8F6B', '#2B6CB0', '#7B52C8', '#D4922A', '#C0392B', '#16A085'];
function HifzCertificate({ name, surah, surahNo, date }) {
  const color = CERT_COLORS[surahNo % CERT_COLORS.length];

  function download() {
    // Build a standalone, printable certificate page.
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Noor Hifz Certificate</title>
    <style>
      body{font-family:'Georgia',serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#fff;}
      .cert{width:760px;padding:48px 56px;border:10px double ${color};border-radius:16px;text-align:center;box-sizing:border-box;}
      .brand{font-size:15px;letter-spacing:3px;color:#777;text-transform:uppercase;}
      h1{font-size:30px;margin:18px 0 4px;color:${color};}
      .name{font-size:38px;font-weight:bold;color:#222;margin:24px 0 6px;font-style:italic;}
      .body{font-size:18px;color:#444;line-height:1.8;}
      .surah{font-size:28px;font-weight:bold;color:${color};margin:8px 0;}
      .seal{margin:26px auto 0;width:90px;height:90px;border-radius:50%;background:${color};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;box-shadow:0 6px 20px rgba(0,0,0,.25);}
      .foot{margin-top:22px;font-size:13px;color:#999;}
      @media print{body{min-height:0;}.cert{margin:20px auto;}}
    </style></head><body>
      <div class="cert">
        <div class="brand">Noor · Islamic Learning</div>
        <h1>Certificate of Hifz</h1>
        <div class="body">This certifies that</div>
        <div class="name">${name}</div>
        <div class="body">has successfully memorised</div>
        <div class="surah">${surah}</div>
        <div class="body">on ${date} &nbsp;·&nbsp; Ma sha Allah! 🌙</div>
        <div class="seal">${'📜'}</div>
        <div class="foot">Keep this special achievement safe — frame it and remember it with pride.</div>
      </div>
      <script>window.onload=function(){setTimeout(function(){window.print();},200);};<\/script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=820,height=620');
    if (w) { w.document.write(html); w.document.close(); }
  }

  return (
    <div className="hifz-cert" style={{ borderColor: color, marginTop: 16 }}>
      <div className="hc-brand">🕌 NOOR · CERTIFICATE OF HIFZ</div>
      <div className="hc-name">{name}</div>
      <div className="hc-body">has successfully memorised</div>
      <div className="hc-surah" style={{ color }}>{surah}</div>
      <div className="hc-body">{date} · Ma sha Allah 🌙</div>
      <div className="hc-seal" style={{ background: color }}>📜</div>
      <button className="btn" onClick={download} style={{ marginTop: 16, width: '100%' }}>⬇️ Download / Print</button>
    </div>
  );
}
