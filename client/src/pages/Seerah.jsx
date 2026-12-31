import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const ERA_COLOR = {
  'pre-prophethood': 'var(--emerald)',
  'early-revelation': 'var(--gold)',
  'turning-point': 'var(--violet)',
  'hijra': 'var(--blue)',
  'final': 'var(--coral)',
};
const ERA_LABEL = {
  'pre-prophethood': '🌅 Pre-Prophethood',
  'early-revelation': '📖 Early Revelation',
  'turning-point': '✨ The Turning Point',
  'hijra': '🕌 Hijra & Madinah',
  'final': '🤲 The Final Years',
};
const NODE_COLOR = { green: 'var(--emerald)', teal: 'var(--blue)', gold: 'var(--gold)' };

export default function Seerah() {
  const navigate = useNavigate();
  const [grouped, setGrouped] = useState([]);
  const [total, setTotal] = useState(0);
  const [readCount, setReadCount] = useState(0);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const [shakeId, setShakeId] = useState(null);
  const timelineRef = useRef(null);

  function load() {
    api.get('/seerah').then((d) => {
      setGrouped(d.grouped);
      setTotal(d.total);
      setReadCount(d.readCount);
    }).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  async function markRead(e) {
    if (e.read) return;
    try {
      await api.post(`/seerah/${e.id}/read`, {});
      setGrouped((g) => g.map((era) => ({ ...era, events: era.events.map((ev) => (ev.id === e.id ? { ...ev, read: true } : ev)) })));
      setReadCount((c) => c + 1);
    } catch (_) {}
  }

  function tapEvent(e) {
    if (!e.unlocked) {
      setShakeId(e.id);
      setTimeout(() => setShakeId(null), 400);
      return;
    }
    setOpen(open === e.id ? null : e.id);
  }

  return (
    <div className="seerah">
      <div className="seerah-head">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>📜 Seerah Timeline</h2>
        <span className="pill">{readCount}/{total} read</span>
      </div>

      <div className="seerah-intro">
        The life of Prophet Muhammad ﷺ (570–632 CE). Tap an event to read its story — every moment anchored to the Qur'an.
      </div>

      {error && <div className="alert error" style={{ margin: 12 }}>{error}</div>}

      <div className="seerah-stack" ref={timelineRef}>
        {grouped.map((era) => (
          <div key={era.era}>
            {/* Era pill centred over the golden thread */}
            <div className="seerah-era-pill" style={{ background: ERA_COLOR[era.era] || 'var(--gold)' }}>
              {ERA_LABEL[era.era] || era.era}
            </div>

            {era.events.map((e) => (
              <div key={e.id} className={`seerah-event ${e.unlocked ? '' : 'locked'} ${shakeId === e.id ? 'shake' : ''}`}>
                <div className={`seerah-dot ${e.node_type} ${e.unlocked ? '' : 'locked'}`}>
                  {e.unlocked ? '' : '🔒'}
                </div>
                <div className="seerah-card" onClick={() => tapEvent(e)}>
                  <div className="sc-row1">
                    <span className="sc-emoji">{e.unlocked ? e.emoji : '🔒'}</span>
                    <span className="sc-title">{e.title}</span>
                  </div>
                  <div className="sc-year">{e.year_ce} CE {e.year_hijri ? '· ' + e.year_hijri : ''}</div>
                  <div className="sc-tags">
                    {e.location && <span className="sc-tag loc">📍 {e.location}</span>}
                    {e.surah_connection && <span className="sc-tag surah">📖 Surah</span>}
                  </div>
                  {!e.unlocked && <div className="sc-lock">Complete a Prophet Story to unlock 🔒</div>}
                  {e.unlocked && <div className="sc-more">{open === e.id ? 'Close ↑' : 'Tap to read →'}</div>}
                </div>

                {open === e.id && e.unlocked && (
                  <div className="seerah-expand">
                    <p className="sc-story">{e.full_story}</p>
                    {e.surah_connection && (
                      <div className="sc-surah">
                        <span>🔗 {e.surah_connection}</span>
                        <button className="btn gold sc-link" onClick={() => {
                          const m = e.surah_connection.match(/([A-Za-z'-]+)\s*(\d{1,3})/);
                          if (m) navigate(`/app/hifz/${Number(m[2])}`);
                        }}>📖 Read the surah</button>
                      </div>
                    )}
                    <div className="seerah-actions">
                      {e.read ? (
                        <button className="btn secondary seerah-read" disabled>✓ Read (+5 XP)</button>
                      ) : (
                        <button className="btn seerah-read" onClick={() => markRead(e)}>✓ Mark as read (+5 XP)</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
