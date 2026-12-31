import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Mistakes() {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress/mistakes').then((d) => setMistakes(d.mistakes)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>📓 My Mistakes</h2>
        <span className="pill">{mistakes.length} to review</span>
      </div>
      <p style={{ padding: '6px 16px 12px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700, lineHeight: 1.5 }}>
        Your personal revision inbox — replay exactly the questions you got wrong.
      </p>

      {loading && <div className="spinner" />}

      {!loading && mistakes.length === 0 && (
        <div className="card center" style={{ margin: 16 }}>🎉 No mistakes yet — keep it up!</div>
      )}

      <div className="list">
        {mistakes.map((m) => (
          <div key={m.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="arabic" style={{ fontSize: 20, flex: 1 }}>{m.question}</span>
              <span className="badge-pill badge-new">{m.kind} · {m.ref}</span>
            </div>
            <div className="mt" style={{ fontSize: 14 }}>
              <div style={{ color: 'var(--emerald-deep)', fontWeight: 800 }}>✓ {m.correct}</div>
              {m.wrong && <div style={{ color: 'var(--coral)', fontWeight: 700 }}>✗ you chose: {m.wrong}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
