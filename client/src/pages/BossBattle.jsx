import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const TIME_PER_Q = 15; // rapid-fire

export default function BossBattle() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [phase, setPhase] = useState('check'); // check | intro | play | done
  const [quiz, setQuiz] = useState(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(TIME_PER_Q);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    api.get('/gamify/boss').then((d) => {
      setStatus(d);
      setPhase(d.active ? 'intro' : 'check');
    }).catch((e) => setError(e.message));
  }, []);

  async function start() {
    setPhase('play');
    try {
      const d = await api.get(`/gamify/boss/quiz?level=${status.level}`);
      setQuiz(d.quiz);
      setIdx(0);
      setScore(0);
    } catch (e) { setError(e.message); setPhase('check'); }
  }

  useEffect(() => {
    if (phase !== 'play' || !quiz) return;
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setFeedback(quiz[idx].answer);
          setPicked(null);
          return TIME_PER_Q;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, quiz, idx]);

  function setFeedback(ans) { window.__fb = ans; }

  function choose(opt) {
    if (picked) return;
    setPicked(opt);
    clearInterval(timerRef.current);
    if (opt === quiz[idx].answer) setScore((s) => s + 1);
  }

  async function next() {
    setPicked(null);
    setTime(TIME_PER_Q);
    if (idx + 1 >= quiz.length) {
      await submit();
    } else {
      setIdx((i) => i + 1);
    }
  }

  async function submit() {
    clearInterval(timerRef.current);
    setPhase('done');
    try {
      const r = await api.post('/gamify/boss/complete', { correct: score, total: quiz.length, level: status.level });
      setResult(r);
    } catch (e) { setError(e.message); }
  }

  if (error) return <div className="alert error" style={{ margin: 16 }}>{error}</div>;

  if (phase === 'check') {
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">👾</div>
        <h2>Boss Battle</h2>
        {status?.active ? (
          <p className="muted" style={{ margin: '8px 0 16px' }}>A boss has appeared! Beat {status.total} surahs? No — prove you know them!</p>
        ) : (
          <p className="muted" style={{ margin: '8px 0 16px' }}>
            No boss right now. Complete surahs in blocks of 5 to challenge the next boss.
          </p>
        )}
        <button className="btn" onClick={() => navigate('/app')}>Back to home</button>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">👾</div>
        <h2>Boss Battle {status.level}!</h2>
        <p className="ar-done">Rapid-fire — you have {TIME_PER_Q}s per question</p>
        <p className="muted" style={{ marginBottom: 16 }}>Score 70%+ to earn the boss badge &amp; bonus XP. Fail and you lose 2 hearts!</p>
        <button className="btn gold" onClick={start}>⚔️ Fight!</button>
      </div>
    );
  }

  if (phase === 'done') {
    const passed = result?.passed;
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">{passed ? '🏆' : '💔'}</div>
        <h2>{passed ? 'Boss defeated!' : 'Boss won this time'}</h2>
        <p className="ar-done">{score} / {quiz.length}</p>
        {passed && result && (
          <div className="reward-row">
            <div className="reward xp"><b>+{result.gained}</b><span>XP</span></div>
            <div className="reward str"><b>👾</b><span>Badge</span></div>
          </div>
        )}
        {!passed && <div className="alert error" style={{ maxWidth: 300, margin: '0 auto 16px' }}>You lost 2 hearts. Review your surahs and try again!</div>}
        {error && <div className="alert error" style={{ maxWidth: 300, margin: '0 auto 16px' }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {passed && <button className="btn" onClick={() => navigate('/app')}>Back to home</button>}
          {!passed && <button className="btn" onClick={() => { setPhase('intro'); }}>Retry</button>}
          {!passed && <button className="btn secondary" onClick={() => navigate('/app')}>Home</button>}
        </div>
      </div>
    );
  }

  const q = quiz[idx];
  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>👾 Boss {status.level}</h2>
        <span className="pill" style={{ background: '#fdeceb', color: '#b83a30' }}>{time}s · {score}✓</span>
      </div>
      <div className="q-area">
        <div className="q-kicker">Rapid fire · {idx + 1} of {quiz.length}</div>
        <div className="ayah-box">
          <div className="ayah-ar">{q.arabic}</div>
        </div>
        <div className="q-prompt">What does this ayah mean?</div>
        <div className="options">
          {q.options.map((opt) => (
            <button
              key={opt}
              className={'opt ' + (picked ? (opt === q.answer ? 'correct' : opt === picked ? 'wrong' : 'dim') : '')}
              onClick={() => choose(opt)}
              disabled={!!picked}
            >
              {opt}
            </button>
          ))}
        </div>
        {picked && (
          <div className="lesson-foot" style={{ position: 'static', padding: 0, background: 'transparent', border: 'none' }}>
            <button className="check gold" onClick={next}>{idx + 1 >= quiz.length ? 'Finish ⚔️' : 'Next'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
