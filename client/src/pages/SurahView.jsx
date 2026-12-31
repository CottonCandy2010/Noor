import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const TRANSLATIONS = [
  { code: 'en.sahih', label: 'English' },
  { code: 'ur.jalandhry', label: 'Urdu' },
  { code: 'fr.hamidullah', label: 'French' },
];

export default function SurahView() {
  const { number } = useParams();
  const navigate = useNavigate();
  const [surah, setSurah] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('read');
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [picked, setPicked] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [xp, setXp] = useState(null);
  const [comboMsg, setComboMsg] = useState('');
  const [lang, setLang] = useState('en.sahih');
  const [showCert, setShowCert] = useState(false);
  const [extraTrans, setExtraTrans] = useState({});
  const [wholeIdx, setWholeIdx] = useState(-1);   // index of ayah currently playing in whole-surah mode
  const wholeAudioRef = useRef(null);
  const [showTajweed, setShowTajweed] = useState(false);
  const [showWords, setShowWords] = useState(false);
  const [tajweedData, setTajweedData] = useState(null);
  const [words, setWords] = useState(null);
  const [wordsLoading, setWordsLoading] = useState(false);
  const [selWord, setSelWord] = useState(null);

  // Load translations once.
  useEffect(() => {
    setSurah(null);
    setError('');
    const qs = TRANSLATIONS.map((t) => t.code).join(',');
    api.get(`/content/surah/${number}?translations=${qs}`).then((d) => {
      // Guard against a malformed/error payload so we never render a half-loaded surah.
      if (!d || !d.meta || !Array.isArray(d.verses) || !d.verses.length) {
        setError('This surah could not be loaded. Please check your connection and retry.');
        return;
      }
      setSurah(d);
      const map = {};
      for (const t of TRANSLATIONS) {
        if (d.verses[0] && d.verses[0][t.code]) map[t.code] = true;
      }
      setExtraTrans(map);
    }).catch((e) => setError(e.message));
  }, [number]);

  const quiz = useMemo(() => {
    if (!surah?.verses?.length) return [];
    const qs = [];
    for (let i = 0; i < Math.min(5, surah.verses.length); i++) {
      const correct = surah.verses[i];
      const others = surah.verses
        .filter((v) => v.numberInSurah !== correct.numberInSurah && v.translation)
        .map((v) => v.translation);
      qs.push({
        ref: correct.numberInSurah,
        arabic: correct.arabic,
        answer: correct.translation,
        options: shuffle([correct.translation, ...shuffle(others).slice(0, 2)]),
      });
    }
    return qs;
  }, [surah]);

  // Cleanup the whole-surah audio on unmount. Declared up here (before any early
  // return) so the hook order is always the same — otherwise the page crashes
  // on re-render once surah data arrives.
  useEffect(() => () => stopWhole(), []);

  if (error) return <div className="alert error" style={{ margin: 12 }}>{error}</div>;
  if (!surah) return <div className="spinner" />;

  const prev = Number(number) + 1;
  const next = Number(number) - 1;

  // Combo multiplier: 5 in a row = 2x, 10+ = 3x.
  function comboMultiplier(c) {
    return c >= 10 ? 3 : c >= 5 ? 2 : 1;
  }

  async function choose(opt) {
    if (picked) return;
    setPicked(opt);
    if (opt === quiz[qIndex].answer) {
      const newCombo = combo + 1;
      setCombo(newCombo);
      setScore((s) => s + 1);
      const mult = comboMultiplier(newCombo);
      if (mult > 1) {
        setComboMsg(`Combo x${mult}! 🔥`);
        // Award bonus XP for the multiplier.
        try { await api.post('/progress/earn', { xp: 5 * mult }); } catch (_) {}
      } else if (newCombo >= 3) {
        setComboMsg(`Combo ${newCombo}! Keep going 🔥`);
      }
      setFeedback('Mashā’Allah, correct!');
    } else {
      setCombo(0);
      setComboMsg('');
      // Log to mistake journal for revision.
      try {
        await api.post('/progress/mistake', {
          kind: 'surah', ref: `${number}:${quiz[qIndex].ref}`,
          question: quiz[qIndex].arabic, correct: quiz[qIndex].answer, wrong: opt,
        });
      } catch (_) {}
      setFeedback(`The meaning is: ${quiz[qIndex].answer}`);
    }
  }

  async function finishQuiz() {
    try {
      const r = await api.post('/progress/surah', { surahId: Number(number), correct: score, total: quiz.length });
      setXp(r);
      if (score === quiz.length) setShowCert(true); // 100% => offer certificate
    } catch (_) {}
  }

  async function markMemorised() {
    try {
      await api.post('/progress/surah', { surahId: Number(number), correct: 0, total: 1, memorised: true });
      setXp({ marked: true });
    } catch (_) {}
  }

  // Toggle tajweed colour-coding (fetches the tajweed edition once).
  async function toggleTajweed() {
    if (showTajweed) { setShowTajweed(false); return; }
    setShowTajweed(true);
    if (!tajweedData) {
      try {
        const d = await api.get(`/content/surah/${number}?tajweed=1`);
        setTajweedData(d);
      } catch (_) {}
    }
  }

  // Toggle word-by-word mode (fetches word data once, cached on server).
  async function toggleWords() {
    if (showWords) { setShowWords(false); setSelWord(null); return; }
    setShowWords(true);
    setSelWord(null);
    if (!words) {
      setWordsLoading(true);
      try {
        const d = await api.get(`/content/surah/${number}/words`);
        setWords(d);
      } catch (_) {}
      setWordsLoading(false);
    }
  }

  function renderArabic(v, i) {
    // Word mode: render tappable word chips.
    if (showWords && words) {
      const vw = words.verses.find((x) => x.verse === v.numberInSurah);
      if (vw && vw.words.length) {
        return (
          <div className="wordline">
            {vw.words.map((w) => (
              <button key={w.position} className={'wchip' + (selWord === `${v.numberInSurah}:${w.position}` ? ' active' : '')}
                onClick={() => setSelWord(selWord === `${v.numberInSurah}:${w.position}` ? null : `${v.numberInSurah}:${w.position}`)}>
                {w.arabic}
                <span className="wtr">{w.translation || '…'}</span>
              </button>
            ))}
          </div>
        );
      }
    }
    // Tajweed mode: render colour-coded segments.
    if (showTajweed && tajweedData?.verses?.[i]?.tajweed) {
      return (
        <div className="tajweed-box">
          {tajweedData.verses[i].tajweed.map((seg, k) => (
            <span key={k} className={seg.type === 'rule' ? `tw-${seg.color}` : 'tw-plain'} title={seg.name || ''}>
              {seg.text}
            </span>
          ))}
        </div>
      );
    }
    // Default.
    return <div className="ayah-ar">{v.arabic}</div>;
  }

  if (showCert) {
    return <Certificate number={number} name={surah.meta.name} english={surah.meta.english_name} onBack={() => setShowCert(false)} />;
  }

  // --- Whole-surah continuous play ------------------------------------
  async function playWhole() {
    if (wholeIdx >= 0) { // stop
      stopWhole();
      return;
    }
    setWholeIdx(0);
    await playAyahAt(0);
  }

  function stopWhole() {
    if (wholeAudioRef.current) { wholeAudioRef.current.pause(); wholeAudioRef.current = null; }
    setWholeIdx(-1);
  }

  async function playAyahAt(i) {
    if (!surah?.verses?.[i]) return;
    if (wholeAudioRef.current) wholeAudioRef.current.pause();
    const a = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${surah.verses[i].globalNumber}.mp3`);
    wholeAudioRef.current = a;
    a.onended = () => {
      const nxt = i + 1;
      if (nxt < surah.verses.length) {
        setWholeIdx(nxt);
        playAyahAt(nxt);
      } else {
        setWholeIdx(-1);
        wholeAudioRef.current = null;
      }
    };
    a.onerror = () => { setWholeIdx(-1); wholeAudioRef.current = null; alert('Could not load recitation. Check connection.'); };
    try { await a.play(); } catch (_) { setWholeIdx(-1); wholeAudioRef.current = null; }
  }

  if (mode === 'quiz' && qIndex >= quiz.length) {
    const pct = quiz.length ? Math.round((score / quiz.length) * 100) : 0;
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">{pct === 100 ? '🏅' : '🌟'}</div>
        <h2>Quiz complete!</h2>
        <p className="ar-done">{score} / {quiz.length}</p>
        {xp && <div className="alert success" style={{ maxWidth: 300, margin: '0 auto 16px' }}>You earned {xp.total_xp} total XP ⭐</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => { setMode('read'); setQIndex(0); setScore(0); setCombo(0); setPicked(null); setFeedback(null); }}>Back to reading</button>
          {pct === 100 && <button className="btn gold" onClick={() => setShowCert(true)}>🎓 View certificate</button>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app/hifz')}>‹</button>
        <h2>{surah.meta.name} <span className="arabic" style={{ fontSize: '1.1rem' }}>{surah.meta.arabic}</span></h2>
        <span className="pill">{surah.meta.verses} ayahs</span>
      </div>

      <div style={{ display: 'flex', gap: 8, padding: '10px 16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button className={`btn ${mode === 'read' ? '' : 'secondary'}`} style={{ fontSize: 14, padding: '9px 14px' }} onClick={() => setMode('read')}>📖 Read</button>
        <button className={`btn ${mode === 'listen' ? '' : 'secondary'}`} style={{ fontSize: 14, padding: '9px 14px' }} onClick={() => setMode('listen')}>🎧 Listen</button>
        <button className={`btn ${mode === 'quiz' ? '' : 'secondary'}`} style={{ fontSize: 14, padding: '9px 14px' }} onClick={() => setMode('quiz')}>✏️ Quiz</button>
        {mode === 'read' && (
          <>
            <button className={`btn ${showTajweed ? '' : 'secondary'}`} style={{ fontSize: 13, padding: '9px 12px' }} onClick={toggleTajweed}>🎨 Tajweed</button>
            <button className={`btn ${showWords ? '' : 'secondary'}`} style={{ fontSize: 13, padding: '9px 12px' }} onClick={toggleWords}>
              {showWords ? '✕ Words' : '🔍 Words'}
            </button>
            <select value={lang} onChange={(e) => setLang(e.target.value)} style={{ padding: '9px 10px', borderRadius: 12, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)', fontWeight: 700, fontSize: 13 }}>
              {TRANSLATIONS.map((t) => (
                <option key={t.code} value={t.code}>{t.label}</option>
              ))}
            </select>
          </>
        )}
        <button className="btn gold" style={{ fontSize: 14, padding: '9px 14px', marginLeft: 'auto' }} onClick={markMemorised}>✅ Memorised</button>
      </div>
      {xp?.marked && <div className="alert success" style={{ margin: '0 16px' }}>Marked as memorised — well done! 🎉</div>}

      {mode === 'read' && (
        <div className="q-area">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <button className={wholeIdx >= 0 ? 'btn gold' : 'btn'} style={{ fontSize: 13, padding: '9px 14px' }} onClick={playWhole}>
              {wholeIdx >= 0 ? '⏸ Stop surah' : '▶ Listen whole surah'}
            </button>
            <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>
              🎧 Mishary Rashid Alafasy · {wholeIdx >= 0 ? `now: ayah ${wholeIdx + 1}` : `auto-advances ${surah.verses.length} ayahs`}
            </span>
          </div>

          {showTajweed && (
            <div className="tajweed-legend">
              <span><i className="legend-ghunnah" /> Ghunnah</span>
              <span><i className="legend-madd" /> Madd</span>
              <span><i className="legend-qalqalah" /> Qalqalah</span>
              <span><i className="legend-ikhfa" /> Ikhfa</span>
              <span><i className="legend-wasl" /> Wasl</span>
            </div>
          )}
          {showWords && !wordsLoading && !words && (
            <div className="alert error" style={{ margin: '0 0 10px' }}>Couldn't load word-by-word data.</div>
          )}

          {surah.verses.map((v, i) => (
            <div
              key={v.numberInSurah}
              className="verse"
              style={wholeIdx === i ? { borderColor: 'var(--emerald)', background: 'var(--emerald-soft)', boxShadow: '0 0 0 2px var(--emerald)' } : {}}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ flex: 1 }}>{renderArabic(v, i)}</div>
                {!showWords && <AyahAudio globalNumber={v.globalNumber} />}
              </div>
              {showWords && <div className="ayah-tr" style={{ textAlign: 'center', marginTop: 4 }}>{v.transliteration}</div>}
              {!showWords && v.transliteration && <div className="ayah-tr">{v.transliteration}</div>}
              <div className="en">{v[lang] ?? v.translation}</div>
              <div className="num">Ayah {v.numberInSurah}</div>
            </div>
          ))}
          {wordsLoading && <div className="spinner" />}

          {showWords && selWord && words && <WordPopup selWord={selWord} words={words} surah={number} onClose={() => setSelWord(null)} />}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 6 }}>
            {prev <= 114 ? <Link className="btn secondary" to={`/app/hifz/${prev}`}>◀ Prev</Link> : <span />}
            {next >= 1 ? <Link className="btn secondary" to={`/app/hifz/${next}`}>Next ▶</Link> : <span />}
          </div>
        </div>
      )}

      {mode === 'listen' && <ListenMode surah={surah} number={number} />}

      {mode === 'quiz' && quiz[qIndex] && (
        <div className="q-area">
          <div className="progress" style={{ height: 10, marginBottom: 14 }}>
            <i style={{ width: `${(qIndex / quiz.length) * 100}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div className="q-kicker" style={{ margin: 0 }}>Ayah {qIndex + 1} of {quiz.length}</div>
            {comboMsg && <span className="badge-pill badge-done">{comboMsg}</span>}
          </div>
          <div className="ayah-box">
            <div className="ayah-ar">{quiz[qIndex].arabic}</div>
          </div>
          <div className="q-prompt">What does this ayah mean?</div>
          <div className="options">
            {quiz[qIndex].options.map((opt) => (
              <button
                key={opt}
                className={'opt ' + (picked ? (opt === quiz[qIndex].answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
                onClick={() => choose(opt)}
                disabled={!!picked}
              >
                {opt}
              </button>
            ))}
          </div>
          {feedback && <div className="alert success mt">{feedback}</div>}
          {picked && (
            <div className="lesson-foot" style={{ position: 'static', padding: 0, background: 'transparent', border: 'none' }}>
              <button className="check" onClick={() => { setPicked(null); setFeedback(null); if (qIndex + 1 >= quiz.length) finishQuiz(); else setQIndex((i) => i + 1); }}>
                {qIndex + 1 >= quiz.length ? 'Finish' : 'Next'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Word-by-word popup — meaning of the tapped word, plus an optional
// Grammar Explainer ("why?") with the word's root and grammar role.
function WordPopup({ selWord, words, surah, onClose }) {
  const [verseStr, posStr] = selWord.split(':');
  const [grammar, setGrammar] = useState(null);
  const [grammarLoading, setGrammarLoading] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const verse = words.verses.find((x) => x.verse === Number(verseStr));
  const word = verse?.words.find((w) => w.position === Number(posStr));
  if (!word) return null;

  async function explainWhy() {
    setShowWhy((s) => !s);
    if (grammar) return;
    setGrammarLoading(true);
    try {
      const d = await api.get(`/content/word/${surah}/${verseStr}/${posStr}`);
      setGrammar(d);
    } catch (_) {
      setGrammar({ error: 'Could not load the grammar for this word.' });
    }
    setGrammarLoading(false);
  }

  return (
    <div className="word-pop" onClick={onClose}>
      <button className="wp-close" onClick={onClose}>✕</button>
      <div className="wp-ar">{word.arabic}</div>
      <div className="wp-tr">{word.translation || '—'}</div>
      {word.transliteration && <div className="wp-tl">{word.transliteration}</div>}

      {!showWhy && (
        <button className="wp-why" onClick={(e) => { e.stopPropagation(); explainWhy(); }}>🤔 Why?</button>
      )}

      {showWhy && grammar && !grammar.error && (
        <div className="wp-grammar">
          <div className="wp-grow"><b>Grammar role:</b> {grammar.grammar || '—'}</div>
          {grammar.arabicGrammar && <div className="wp-garab">{grammar.arabicGrammar}</div>}
          {grammar.root && <div className="wp-groot"><b>Root letters:</b> {grammar.root}{grammar.rootArabic ? ` (${grammar.rootArabic})` : ''}</div>}
          <p className="wp-gdesc">This tells us the job of the word in the sentence — knowing its root helps you spot it in other verses too. 🌟</p>
        </div>
      )}
      {showWhy && grammarLoading && <div className="wp-grammar muted">Loading the grammar…</div>}
      {showWhy && grammar?.error && <div className="wp-grammar muted">{grammar.error}</div>}

      <div className="wp-note">Ayah {verseStr} · word {posStr}</div>
    </div>
  );
}

// Listening Mode — plays a recitation, kid taps which ayah they heard.
function ListenMode({ surah, number }) {
  const [q, setQ] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [rounds, setRounds] = useState(null);
  const [done, setDone] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    // Build rounds: each round = a target ayah + 2 distractors.
    const verses = surah.verses;
    const r = [];
    for (let i = 0; i < Math.min(5, verses.length); i++) {
      const target = verses[i];
      const others = shuffle(verses.filter((v) => v.numberInSurah !== target.numberInSurah)).slice(0, 2);
      r.push({ target, options: shuffle([target, ...others]) });
    }
    setRounds(r);
    return () => { if (audioRef.current) audioRef.current.pause(); };
  }, [surah]);

  async function playRound() {
    if (audioRef.current) audioRef.current.pause();
    const a = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${rounds[q].target.globalNumber}.mp3`);
    audioRef.current = a;
    try { await a.play(); } catch (_) {}
  }

  async function finish() {
    setDone(true);
    try { await api.post('/progress/surah', { surahId: Number(number), correct: score, total: rounds.length }); } catch (_) {}
  }

  if (done) {
    return (
      <div className="card done-screen" style={{ margin: 16 }}>
        <div className="burst">🎧</div>
        <h2>Listening complete!</h2>
        <p className="ar-done">{score} / {rounds.length}</p>
        <button className="btn" onClick={() => { setDone(false); setQ(0); setScore(0); setPicked(null); setRounds(null); }}>Play again</button>
      </div>
    );
  }

  if (!rounds) return <div className="spinner" />;
  const cur = rounds[q];

  return (
    <div className="q-area">
      <div className="progress" style={{ height: 10, marginBottom: 14 }}>
        <i style={{ width: `${(q / rounds.length) * 100}%` }} />
      </div>
      <div className="q-kicker">🎧 Listening · {q + 1} of {rounds.length}</div>
      <div className="ayah-box" style={{ cursor: 'pointer' }} onClick={playRound}>
        <button className="audio" onClick={(e) => { e.stopPropagation(); playRound(); }} style={{ background: 'var(--emerald-soft)' }}>▶</button>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 22, padding: '20px 0 8px' }}>Tap to hear the recitation</div>
        <div className="ayah-tr">Which ayah did you just hear?</div>
      </div>
      <div className="options">
        {cur.options.map((opt) => (
          <button
            key={opt.numberInSurah}
            className={'opt ' + (picked ? (opt.numberInSurah === cur.target.numberInSurah ? 'correct' : opt.numberInSurah === picked.numberInSurah ? 'wrong' : 'dim') : '')}
            onClick={() => {
              if (picked) return;
              setPicked(opt);
              if (opt.numberInSurah === cur.target.numberInSurah) setScore((s) => s + 1);
            }}
            disabled={!!picked}
          >
            <span className="arabic" style={{ direction: 'rtl', display: 'block', textAlign: 'center', fontSize: 20 }}>{opt.arabic}</span>
            <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, display: 'block', textAlign: 'center' }}>Ayah {opt.numberInSurah}</span>
          </button>
        ))}
      </div>
      {picked && (
        <div className="lesson-foot" style={{ position: 'static', padding: 0, background: 'transparent', border: 'none' }}>
          <button className="check" onClick={() => { setPicked(null); if (q + 1 >= rounds.length) finish(); else setQ((x) => x + 1); }}>
            {q + 1 >= rounds.length ? 'Finish 🎧' : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
}

// Audio play button for a single ayah (Mishary Rashid Alafasy recitation).
function AyahAudio({ globalNumber }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => { if (audioRef.current) audioRef.current.pause(); };
  }, []);

  async function toggle() {
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    if (!audioRef.current) {
      const a = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalNumber}.mp3`);
      a.onended = () => setPlaying(false);
      a.onerror = () => { setPlaying(false); alert('Could not load recitation. Check your connection.'); };
      audioRef.current = a;
    }
    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch (_) { setPlaying(false); }
  }

  return (
    <button className="audio" title="Listen (Alafasy)" onClick={toggle} style={{ position: 'static', flex: '0 0 auto', background: 'var(--emerald-soft)', border: '1px solid var(--sand-line)' }}>
      {playing ? '⏸' : '▶'}
    </button>
  );
}

// Printable certificate on 100%.
function Certificate({ number, name, english, onBack }) {
  const { user } = useAuth();
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={onBack}>‹</button>
        <h2>🎓 Certificate</h2>
      </div>
      <div className="q-area">
        <div id="certificate" style={{
          background: 'linear-gradient(160deg,#fffdf6,#fdf3dc)', border: '3px solid var(--gold)',
          borderRadius: 20, padding: 28, textAlign: 'center', position: 'relative',
        }}>
          <div style={{ fontSize: 40 }}>📜</div>
          <p style={{ letterSpacing: 3, textTransform: 'uppercase', fontSize: 11, fontWeight: 800, color: 'var(--gold-deep)', margin: '6px 0 14px' }}>
            Noor Academy
          </p>
          <h2 style={{ fontFamily: "'Baloo 2',cursive", fontSize: 30, margin: 0 }}>Certificate of Completion</h2>
          <p style={{ margin: '18px 0 4px', fontWeight: 700, color: 'var(--muted)' }}>This certifies that</p>
          <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 30, color: 'var(--emerald-deep)', margin: '4px 0' }}>
            {user?.username || 'Student'}
          </p>
          <p style={{ margin: '8px 0', fontWeight: 700 }}>
            has memorised <span className="arabic" style={{ fontSize: 22 }}>{name}</span>
            <br /><span style={{ color: 'var(--muted)' }}>{english}</span>
          </p>
          <p style={{ margin: '14px 0 20px', fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>
            Surah {number} · {date}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
            <div>
              <div style={{ width: 110, height: 1, background: 'var(--ink)' }} />
              <p style={{ fontSize: 11, fontWeight: 800, marginTop: 6 }}>Teacher's signature</p>
            </div>
            <div style={{ fontSize: 44 }}>🏅</div>
            <div>
              <div style={{ width: 110, height: 1, background: 'var(--ink)' }} />
              <p style={{ fontSize: 11, fontWeight: 800, marginTop: 6 }}>Date</p>
            </div>
          </div>
        </div>
        <button className="btn gold block mt" onClick={() => window.print()}>🖨️ Print certificate</button>
        <p className="muted center mt" style={{ fontSize: 12 }}>Parents can print and frame this!</p>
      </div>
    </div>
  );
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
