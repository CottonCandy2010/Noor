import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const A11Y_KEY = 'noor-a11y';

function loadA11y() {
  try { return localStorage.getItem(A11Y_KEY) === 'on'; } catch (_) { return false; }
}

export default function Settings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [a11y, setA11y] = useState(loadA11y);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    // Apply/remove the accessibility class on the root element.
    document.documentElement.classList.toggle('a11y', a11y);
    try { localStorage.setItem(A11Y_KEY, a11y ? 'on' : 'off'); } catch (_) {}
  }, [a11y]);

  useEffect(() => {
    api.get('/progress/insights').then(setInsights).catch(() => {});
  }, []);

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>⚙️ Settings</h2>
      </div>

      {/* Accessibility */}
      <div className="card" style={{ margin: '12px 16px', padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 18 }}>♿ Accessibility Mode</div>
            <p className="muted" style={{ fontSize: 13, fontWeight: 600, margin: '4px 0 0', lineHeight: 1.5 }}>
              Larger text, higher contrast, less motion. Inclusivity is good design — Noor should be easy for everyone to enjoy.
            </p>
          </div>
          <button
            aria-pressed={a11y}
            aria-label="Toggle accessibility mode"
            className={`btn ${a11y ? 'gold' : 'secondary'}`}
            style={{ flexShrink: 0, minWidth: 92 }}
            onClick={() => setA11y((v) => !v)}
          >
            {a11y ? 'On ✓' : 'Off'}
          </button>
        </div>
      </div>

      {/* Kid-friendly analytics */}
      <div className="card" style={{ margin: '12px 16px', padding: 18 }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 18, marginBottom: 10 }}>📊 Our Noor Learning Family</div>
        {!insights ? (
          <p className="muted" style={{ fontSize: 13, fontWeight: 600 }}>Loading…</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="insight-tile">
              <div className="insight-num">{insights.totalKids}</div>
              <div className="insight-lbl">kids are learning with Noor</div>
            </div>
            <div className="insight-tile">
              <div className="insight-num">{insights.dailyActive}</div>
              <div className="insight-lbl">learning today 🎉</div>
            </div>
            <div className="insight-tile">
              <div className="insight-num">⭐ {insights.mostPlayed}</div>
              <div className="insight-lbl">most-loved world</div>
            </div>
            <div className="insight-tile">
              <div className="insight-num">{insights.totalQuestions}</div>
              <div className="insight-lbl">answers given together</div>
            </div>
          </div>
        )}
        {insights && insights.mostMissed && insights.mostMissed.length > 0 && (
          <p className="muted" style={{ fontSize: 12, fontWeight: 600, marginTop: 12, lineHeight: 1.5 }}>
            💡 A few friends are practising: {insights.mostMissed.join(' · ')}. You can help them by nailing those topics!
          </p>
        )}
      </div>

      <p className="note">You are signed in as <b>{user?.username}</b>.</p>
    </div>
  );
}
