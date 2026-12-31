import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import TeacherTools from '../components/TeacherTools.jsx';
import StoryGenerator from '../components/StoryGenerator.jsx';

export default function ParentDashboard() {
  const { user } = useAuth();
  const [kids, setKids] = useState([]);
  const [linkName, setLinkName] = useState('');
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [msg, setMsg] = useState('');

  async function refresh() {
    const d = await api.get('/user/linked');
    setKids(d.kids);
  }

  useEffect(() => {
    if (user && (user.role === 'parent' || user.role === 'teacher' || user.role === 'admin')) {
      refresh().catch(() => {});
    }
  }, [user]);

  if (!user || (user.role !== 'parent' && user.role !== 'teacher' && user.role !== 'admin')) {
    return <Navigate to="/login" replace />;
  }

  async function link() {
    setMsg('');
    try {
      await api.post('/user/link', { username: linkName.trim() });
      setLinkName('');
      setMsg('Kid linked ✓');
      await refresh();
    } catch (e) {
      setMsg(e.message);
    }
  }

  async function view(kid) {
    setSelected(kid);
    const d = await api.get(`/progress/child/${kid.id}`);
    setDetail(d);
  }

  return (
    <div>
        <h1>Parent / Teacher Dashboard 👨‍👩‍👧</h1>
      <p className="muted">Link kid accounts and follow their progress across all four worlds.</p>

      {(user?.role === 'teacher' || user?.role === 'admin') && <TeacherTools />}

      <StoryGenerator />

      <div className="card">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            style={{ flex: 1, minWidth: 200, padding: '11px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            placeholder="Kid's username to link"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
          />
          <button className="btn" onClick={link}>Link kid</button>
        </div>
        {msg && <div className="alert success mt">{msg}</div>}
      </div>

      <div className="grid grid-2 mt">
        {kids.map((kid) => (
          <button key={kid.id} className="card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => view(kid)}>
            <strong>{kid.username}</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              ⭐ {kid.total_xp} XP · 🔥 {kid.streak} streak · ❤️ {kid.hearts}/5
            </div>
            <div className="muted">{kid.city ? `${kid.city}, ${kid.country}` : 'No location set'}</div>
          </button>
        ))}
      </div>

      {detail && (
        <div className="card mt">
          <h2 style={{ marginTop: 0 }}>{selected.username}'s progress</h2>
          <div className="stats">
            <div className="stat"><span>📖</span> Surahs {detail.summary.surahs_done}/{detail.summary.surahs_total}</div>
            <div className="stat"><span>🕊️</span> Prophets {detail.summary.prophets_done}/25</div>
            <div className="stat"><span>🌟</span> Names {detail.summary.names_done}/99</div>
          </div>
          {detail.surahs.length > 0 && (
            <>
              <h3>Memorised surahs</h3>
              <div className="list">
                {detail.surahs.filter((s) => s.memorised >= 1).map((s) => (
                  <div className="row" key={s.number}>
                    <div className="grow"><strong>{s.number}. {s.english_name}</strong></div>
                    <span className="badge-pill badge-done">{s.memorised >= 2 ? 'Memorised' : 'Learning'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {detail.prophets.length > 0 && (
            <>
              <h3>Prophet stories</h3>
              <div className="grid grid-3">
                {detail.prophets.map((p) => (
                  <div className="card" key={p.name_english} style={{ padding: 12 }}>{p.name_english} ⭐{p.stars}</div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
