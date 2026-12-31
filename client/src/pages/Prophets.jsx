import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Prophets() {
  const { user } = useAuth();
  const [prophets, setProphets] = useState([]);
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    api.get('/content/prophets').then((d) => setProphets(d.prophets)).catch(() => {});
    api.get('/progress/prophet').then((d) => setProgress(d.progress)).catch(() => {});
  }, []);

  if (user && user.role !== 'kid') return <Navigate to="/parent" replace />;

  const done = {};
  progress.forEach((p) => (done[p.prophet_id] = p.completed));
  const doneCount = prophets.filter((p) => done[p.id]).length;

  return (
    <div>
      <div className="subhead">
        <Link to="/app" className="back">‹</Link>
        <h2>📜 Prophet Stories</h2>
        <span className="pill">{doneCount}/{prophets.length} done</span>
      </div>
      <p style={{ padding: '6px 16px 12px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700, lineHeight: 1.5 }}>
        Read the story, then a detailed summary and the lesson of each prophet — peace be upon them all.
      </p>

      {/* Prophet Muhammad ﷺ is also a prophet — Seerah lives here too */}
      <div style={{ padding: '0 16px 14px' }}>
        <Link className="world w-sto" to="/app/seerah" style={{ textDecoration: 'none', minHeight: 'auto', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="wic">⏳</div>
            <div>
              <h3 style={{ margin: 0 }}>Seerah Timeline</h3>
              <p style={{ margin: 0, fontSize: 12, opacity: .9 }}>The life of Prophet Muhammad ﷺ (570–632 CE)</p>
            </div>
          </div>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '0 16px' }}>
        {prophets.map((p) => (
          <Link key={p.id} className="prop-card" to={`/app/prophets/${p.id}`}>
            <div className="si">{p.emoji}</div>
            <h3>{p.name_english}</h3>
            <span className="ar">{p.name_arabic}</span>
            {done[p.id] && <span className="badge-pill badge-done" style={{ marginTop: 8, textAlign: 'center' }}>Completed ✓</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
