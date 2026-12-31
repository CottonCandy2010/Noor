import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/admin/overview').then(setData).catch(() => {});
      api.get('/admin/analytics').then(setAnalytics).catch(() => {});
    }
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to={user.role === 'kid' ? '/app' : '/parent'} replace />;

  if (!data) return <div className="spinner" />;
  const s = data.stats;

  return (
    <div>
      <h1>Admin Dashboard 🛠️</h1>
      <div className="stats">
        <div className="stat"><span>👥</span> {s.users} users</div>
        <div className="stat"><span>🧒</span> {s.kids} kids</div>
        <div className="stat"><span>👨‍👩‍👧</span> {s.parentsTeachers} parents/teachers</div>
        <div className="stat"><span>📖</span> {s.surahs} surahs</div>
        <div className="stat"><span>🕊️</span> {s.prophets} prophets</div>
        <div className="stat"><span>🌟</span> {s.names} names</div>
        <div className="stat"><span>⭐</span> {s.totalXpAll} XP total</div>
      </div>

      {analytics && (
        <div className="card mt">
          <h2 style={{ marginTop: 0 }}>📊 Product analytics</h2>
          <div className="stats">
            <div className="stat-pill">📈 <span>{analytics.totals.dailyActiveUsers}</span><span className="label">active today</span></div>
            <div className="stat-pill">⭐ <span>{analytics.totals.xpGiven}</span><span className="label">XP given</span></div>
            <div className="stat-pill">🏅 <span>{analytics.totals.badgesEarned}</span><span className="label">badges</span></div>
            <div className="stat-pill">🏫 <span>{analytics.totals.classes}</span><span className="label">classes</span></div>
            <div className="stat-pill">📋 <span>{analytics.totals.homework}</span><span className="label">homework</span></div>
          </div>

          <h3>Most played worlds</h3>
          <div className="list">
            {analytics.mostPlayed.map((w) => (
              <div key={w.world} className="row"><div className="grow"><strong>{w.world}</strong></div><span className="badge">{w.value}</span></div>
            ))}
          </div>

          {analytics.mostMissed.length > 0 && (
            <>
              <h3>Most-missed questions globally</h3>
              <div className="list">
                {analytics.mostMissed.map((m, i) => (
                  <div key={i} className="row"><div className="grow"><strong>{m.kind} · {m.ref}</strong></div><span className="badge">{m.c} misses</span></div>
                ))}
              </div>
            </>
          )}

          {analytics.badges.length > 0 && (
            <>
              <h3>Badges earned</h3>
              <div className="stats">
                {analytics.badges.map((b) => (
                  <div key={b.badge_key} className="stat-pill">{b.badge_key} <span className="label">×{b.c}</span></div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="card mt">
        <h2 style={{ marginTop: 0 }}>All users</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
              <th style={{ padding: 8 }}>Username</th>
              <th style={{ padding: 8 }}>Role</th>
              <th style={{ padding: 8 }}>Age</th>
              <th style={{ padding: 8 }}>Location</th>
              <th style={{ padding: 8 }}>XP</th>
              <th style={{ padding: 8 }}>Streak</th>
              <th style={{ padding: 8 }}>Hearts</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: 8 }}>{u.username}</td>
                <td style={{ padding: 8 }}>{u.role}</td>
                <td style={{ padding: 8 }}>{u.age ?? '—'}</td>
                <td style={{ padding: 8 }}>{u.city ? `${u.city}, ${u.country}` : '—'}</td>
                <td style={{ padding: 8 }}>{u.total_xp}</td>
                <td style={{ padding: 8 }}>{u.streak}</td>
                <td style={{ padding: 8 }}>{u.hearts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
