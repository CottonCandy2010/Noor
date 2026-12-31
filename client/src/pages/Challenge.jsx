import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const TIME_PER_Q = 25; // seconds
const REWARD_BASE = 30;

export default function Challenge() {
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [surahNumber, setSurahNumber] = useState(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(TIME_PER_Q);
  const [picked, setPicked] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    api.post('/gamify/challenge', {}).then((d) => {
      setQuiz(d.quiz);
      setSurahNumber(d.surahNumber);
      setStarting(false);
    }).catch((e) => { setError(e.message); setStarting(false); });
  }, []);

  // Countdown timer per question.
  useEffect(() => {
    if (!quiz || done || starting) return;
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          // time up => treat as wrong, auto-advance
          setFeedback(`Time's up! The meaning is: ${quiz[idx].answer}`);
          setPicked(null);
          return TIME_PER_Q;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz, idx, done, starting]);

  function choose(opt) {
    if (picked) return;
    setPicked(opt);
    clearInterval(timerRef.current);
    if (opt === quiz[idx].answer) setScore((s) => s + 1);
    setFeedback(opt === quiz[idx].answer ? 'Mashā’Allah, correct!' : `The meaning is: ${quiz[idx].answer}`);
  }

  async function next() {
    setPicked(null);
    setFeedback(null);
    setTime(TIME_PER_Q);
    if (idx + 1 >= quiz.length) {
      await finish();
    } else {
      setIdx((i) => i + 1);
    }
  }

  async function finish() {
    clearInterval(timerRef.current);
    setDone(true);
    try {
      const r = await api.post('/gamify/challenge/complete', { correct: score, total: quiz.length });
      setResult(r);
    } catch (e) {
      setError(e.message);
    }
  }

  if (starting) return <div className="spinner" />;
  if (error && !quiz) return <div className="alert error" style={{ margin: 16 }}>{error}</div>;

  if (done) {
    const total = quiz.length;
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">⚡</div>
        <h2>Daily Challenge!</h2>
        <p className="ar-done">{score} / {total}</p>
        {result && (
          <div className="reward-row">
            <div className="reward xp"><b>+{result.bonus}</b><span>XP</span></div>
            <div className="reward str"><b>⚡</b><span>Badge</span></div>
          </div>
        )}
        {result && <div className="alert success" style={{ maxWidth: 300, margin: '0 auto 16px' }}>Total XP now {result.total_xp} ⭐</div>}
        {error && <div className="alert error" style={{ maxWidth: 300, margin: '0 auto 16px' }}>{error}</div>}
        <button className="btn" onClick={() => navigate('/app')}>Back to home</button>
      </div>
    );
  }

  const q = quiz[idx];
  const pct = ((idx + 1) / quiz.length) * 100;

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>⚡ Daily Challenge</h2>
        <span className="pill" style={{ background: 'var(--gold-soft)', color: 'var(--gold-deep)' }}>{time}s</span>
      </div>

      <div className="lesson-top" style={{ paddingBottom: 0 }}>
        <div className="progress"><i style={{ width: `${pct}%` }} /></div>
      </div>

      <div className="q-area">
        <div className="q-kicker">Surah {surahNumber} · {idx + 1} of {quiz.length}</div>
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
        {feedback && <div className="alert success mt">{feedback}</div>}
        {picked && (
          <div className="lesson-foot" style={{ position: 'static', padding: 0, background: 'transparent', border: 'none' }}>
            <button className="check" onClick={next}>{idx + 1 >= quiz.length ? 'Finish ⚡' : 'Next'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
