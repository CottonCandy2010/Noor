import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { Avatar } from '../components/Avatar.jsx';

export default function League() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('family');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/league').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error" style={{ margin: 16 }}>{error}</div>;
  if (!data) return <div className="spinner" />;

  const list = tab === 'family' ? data.family : data.all;
  const weekLabel = new Date(data.weekStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🏆 League Tables</h2>
        <span className="pill">Resets Mon</span>
      </div>

      <div className="deck-modebar">
        <button className={`deck-mode ${tab === 'family' ? 'active' : ''}`} style={{ fontSize: 13 }} onClick={() => setTab('family')}>👨‍👩‍👧 My Family</button>
        <button className={`deck-mode ${tab === 'all' ? 'active' : ''}`} style={{ fontSize: 13 }} onClick={() => setTab('all')}>🌍 Everyone</button>
      </div>

      <div style={{ padding: '10px 16px 0' }}>
        <Link className="btn gold" style={{ width: '100%', fontSize: 14 }} to="/app/quest">⚡ Quick Quest — earn XP fast</Link>
      </div>

      <div className="muted" style={{ padding: '8px 16px', fontSize: 12, fontWeight: 700 }}>
        This week's XP (from {weekLabel}). Resets every Monday.
      </div>

      <div className="list" style={{ padding: '0 16px' }}>
        {list.map((k, i) => (
          <div key={k.id} className="row" style={{ background: k.isMe ? 'var(--emerald-soft)' : 'var(--card)' }}>
            <div style={{ width: 28, textAlign: 'center', fontWeight: 800, color: i === 0 ? 'var(--gold)' : i === 1 ? 'var(--muted)' : i === 2 ? 'var(--coral)' : 'var(--ink-light)' }}>
              {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
            </div>
            <Avatar user={{ avatar: k.avatar }} size={34} />
            <div className="grow">
              <strong>{k.username}{k.isMe ? ' (you)' : ''}</strong>
              <div className="badge">🔥 {k.streak} streak · ⭐ {k.totalXp} total</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 16 }}>{k.weekXp}</div>
              <div className="badge">XP this week</div>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card center">No kids here yet.</div>}
      </div>
    </div>
  );
}
