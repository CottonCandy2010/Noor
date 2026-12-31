import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Quest() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('loading'); // loading | intro | play | done
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [picked, setPicked] = useState(null);
  const [time, setTime] = useState(15);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const timerRef = useRef(null);

  function start() {
    setPhase('loading');
    api.get('/quest').then((d) => {
      setQuestions(d.questions);
      setIdx(0); setScore(0); setCombo(0); setBestCombo(0); setPicked(null); setTime(d.timePerQ || 15);
      setPhase('play');
    }).catch((e) => { setError(e.message); setPhase('intro'); });
  }

  useEffect(() => { start(); /* eslint-disable-next-line */ }, []);

  // Countdown per question.
  useEffect(() => {
    if (phase !== 'play' || !questions.length) return;
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setPicked('__timeout__');
          setCombo(0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, idx]);

  function choose(opt) {
    if (picked) return;
    clearInterval(timerRef.current);
    setPicked(opt);
    const q = questions[idx];
    if (opt === q.answer) {
      setScore((s) => s + 1);
      const c = combo + 1;
      setCombo(c);
      setBestCombo((b) => Math.max(b, c));
    } else {
      setCombo(0);
    }
  }

  async function next() {
    setPicked(null);
    setTime(15);
    if (idx + 1 >= questions.length) {
      setPhase('done');
      try {
        const r = await api.post('/quest/complete', { correct: score, total: questions.length });
        setResult(r);
      } catch (_) {}
    } else {
      setIdx((i) => i + 1);
    }
  }

  if (error && phase === 'intro') return <div className="alert error" style={{ margin: 16 }}>{error}<div style={{ marginTop: 8 }}><button className="btn" onClick={start}>Retry</button></div></div>;
  if (phase === 'loading') return <div className="spinner" />;

  // INTRO
  if (phase === 'intro') {
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">⚡</div>
        <h2>Quick Quest</h2>
        <p className="muted" style={{ margin: '8px 0 16px' }}>6 fast questions on surahs, Names of Allah & the prophets. Beat the clock!</p>
        <button className="btn" onClick={start}>▶ Start</button>
      </div>
    );
  }

  // DONE
  if (phase === 'done') {
    const pct = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">{pct === 100 ? '🏆' : pct >= 60 ? '🎉' : '💪'}</div>
        <h2>{pct === 100 ? 'Perfect quest!' : pct >= 60 ? 'Quest complete!' : 'Nice try!'}</h2>
        <p className="ar-done">{score} / {questions.length}</p>
        {bestCombo >= 3 && <div className="alert success" style={{ maxWidth: 260, margin: '0 auto 10px' }}>🔥 Best combo x{bestCombo}!</div>}
        {result && <div className="alert success" style={{ maxWidth: 260, margin: '0 auto 10px' }}>+{result.xp} XP ⭐</div>}
        <button className="btn" onClick={start}>🔁 Play again</button>
        <button className="btn secondary" style={{ marginTop: 8 }} onClick={() => navigate('/app')}>Back home</button>
      </div>
    );
  }

  const q = questions[idx];
  if (!q) return <div className="spinner" />;
  const timeColor = time <= 5 ? 'var(--coral)' : 'var(--emerald)';

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>⚡ Quick Quest</h2>
        <span className="pill" style={{ color: timeColor, fontWeight: 900 }}>{time}s</span>
      </div>

      <div className="q-area">
        <div className="progress" style={{ height: 10, marginBottom: 12 }}>
          <i style={{ width: `${(idx / questions.length) * 100}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div className="q-kicker" style={{ margin: 0 }}>Quest {idx + 1} of {questions.length}</div>
          {combo >= 2 && <span className="badge-pill badge-done">🔥 x{combo}</span>}
        </div>

        <div className="q-prompt" style={{ textAlign: 'center' }}>{q.prompt}</div>

        <div className="options">
          {q.options.map((opt, i) => (
            <button
              key={i}
              className={'opt ' + (picked ? (opt === q.answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
              onClick={() => choose(opt)}
              disabled={!!picked}
            >
              {opt}
            </button>
          ))}
        </div>

        {picked === '__timeout__' && <div className="alert error mt">⏰ Time's up! The answer was: {q.answer}</div>}
        {picked && picked !== '__timeout__' && (
          <div className="alert success mt">{picked === q.answer ? '✅ Correct!' : `Not quite — ${q.answer}`}</div>
        )}

        {picked && (
          <button className="btn block mt" onClick={next}>{idx + 1 >= questions.length ? 'Finish ⚡' : 'Next ▶'}</button>
        )}
      </div>
    </div>
  );
}
