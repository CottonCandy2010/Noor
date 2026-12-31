import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

const PANELS = [
  { key: 'story_panel_1', step: 'The beginning' },
  { key: 'story_panel_2', step: 'The middle' },
  { key: 'story_panel_3', step: 'The end' },
];

export default function ProphetView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prophet, setProphet] = useState(null);
  const [panel, setPanel] = useState(0);       // 0..2 story panels, 3 = summary
  const [xp, setXp] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.get(`/content/prophet/${id}`).then((d) => setProphet(d.prophet)).catch(() => {});
  }, [id]);

  if (!prophet) return <div className="spinner" />;

  const totalSteps = PANELS.length + 1; // 3 panels + summary
  const isSummary = panel >= PANELS.length;

  async function complete() {
    try {
      // Story completion awards 3 stars (no quiz) — 30 XP.
      const r = await api.post('/progress/prophet', { prophetId: prophet.id, stars: 3 });
      setXp(r);
      setDone(true);
    } catch (_) {}
  }

  if (done) {
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">📜</div>
        <h2>Story complete!</h2>
        <p className="ar-done">{prophet.name_english}</p>
        <div className="reward-row">
          <div className="reward xp"><b>+30</b><span>XP</span></div>
          <div className="reward str"><b>⭐⭐⭐</b><span>Stars</span></div>
        </div>
        {xp && <div className="alert success" style={{ maxWidth: 300, margin: '0 auto 16px' }}>Total XP now {xp.total_xp} ⭐</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => navigate('/app/prophets')}>Back to stories</button>
          <button className="btn secondary" onClick={() => { setPanel(0); setDone(false); }}>Read again</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app/prophets')}>‹</button>
        <h2>{prophet.name_english}</h2>
        <span className="pill">{isSummary ? 'Summary' : PANELS[panel].step}</span>
      </div>

      <div className="lesson-top" style={{ paddingBottom: 0 }}>
        <div className="progress"><i style={{ width: `${(panel / totalSteps) * 100}%` }} /></div>
      </div>

      <div className="q-area">
        {!isSummary ? (
          <div className="story-card">
            <div className="si">{prophet.emoji}</div>
            <h3>{PANELS[panel].step}</h3>
            <p>{prophet[PANELS[panel].key]}</p>
            <div className="dots">
              {PANELS.map((_, k) => <i key={k} className={k === panel ? 'on' : ''} />)}
            </div>
          </div>
        ) : (
          <div className="summary-card">
            <h3>📜 The story of {prophet.name_english}</h3>
            <p className="s-p">{prophet.summary}</p>
            <div className="lesson">
              <b>💡 The lesson</b>
              <span>{prophet.lesson}</span>
            </div>
          </div>
        )}
      </div>

      <div className="lesson-foot">
        {isSummary ? (
          <button className="check gold" onClick={complete}>✨ Complete &amp; earn 30 XP</button>
        ) : (
          <button className="check" onClick={() => setPanel((p) => p + 1)}>
            {panel < PANELS.length - 1 ? 'Next ▶' : 'Read the summary 📜'}
          </button>
        )}
      </div>
    </div>
  );
}
