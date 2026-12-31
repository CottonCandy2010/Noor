import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { DuaOfTheDay, HijriWidget, BadgesRow, KidHomework } from '../components/HomeWidgets.jsx';

// All the worlds as pastel boxes on the home screen.
// Four main worlds on the front, everything else lives in "More Worlds".
const WORLDS = [
  { key: 'hifz', w: 'w-mem', emoji: '📖', title: 'Memorise', sub: 'Hifz & full surah listening', route: '/app/hifz' },
  { key: 'namaz', w: 'w-red', emoji: '🕌', title: 'Prayer', sub: 'Timing checklist · wudhu · salah', route: '/app/namaz' },
  { key: 'prophets', w: 'w-orange', emoji: '📜', title: 'Prophet Stories', sub: 'All prophets & Seerah', route: '/app/prophets' },
  { key: 'names', w: 'w-yellow', emoji: '🌟', title: '99 Names', sub: 'Flip flashcards', route: '/app/names' },
];

function Star({ cls }) {
  return (
    <svg className={cls} viewBox="0 0 100 100">
      <path fill="#fff" d="M50 0l12 26 26-12-12 26 24 10-24 10 12 26-26-12-12 26-12-26-26 12 12-26L0 60l24-10L12 24l26 12z" />
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/progress/overview').then(setOverview).catch((e) => setError(e.message));
  }, []);

  if (user && user.role !== 'kid') return <Navigate to="/parent" replace />;

  return (
    <div>
      <div className="hub-hero">
        <Star cls="star8 s1" />
        <Star cls="star8 s2" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative' }}>
          <Link to="/app/avatar" title="Edit avatar" style={{ textDecoration: 'none' }}>
            <Avatar user={user} size={64} />
          </Link>
          <div>
            <h1 style={{ fontSize: 30 }}>Noor <span style={{ fontSize: 22 }}>🌙</span></h1>
            <div className="sub">Salam, {user?.username}!</div>
          </div>
        </div>
        <div className="hub-stats">
          <div className="hub-stat">🔥 <span className="lbl">{user?.streak ?? 0}-day streak</span></div>
          <div className="hub-stat">⭐ <span className="lbl">{user?.total_xp ?? 0} XP</span></div>
          <div className="hub-stat">❤️ <span className="lbl">{(user?.hearts ?? 5)}/5</span></div>
          <div className="hub-stat">🧊 <span className="lbl">{user?.streak_freeze ?? 0}</span></div>
        </div>
      </div>

      {error && <div className="alert error" style={{ margin: 12 }}>{error}</div>}

      {/* Four main worlds */}
      <div className="worlds">
        {WORLDS.map((w) => {
          const data = overview?.worlds?.[w.key] || { total: 0, done: 0, dueReviews: 0 };
          const pct = data.total ? Math.round((data.done / data.total) * 100) : 0;
          return (
            <Link key={w.key} className={`world ${w.w}`} to={w.route} style={{ minHeight: 128 }}>
              <div className="wic">{w.emoji}</div>
              <h3>{w.title}</h3>
              <p>{`${data.done}/${data.total}${w.key === 'hifz' && data.dueReviews ? ` · ${data.dueReviews} to review` : ''}`}</p>
              <div className="pwrap"><i style={{ width: pct }} /></div>
            </Link>
          );
        })}
      </div>

      {/* More Worlds — clean link below the main four */}
      <div style={{ padding: '10px 16px 4px' }}>
        <Link className="more-worlds-btn" to="/app/more">
          📚 More Worlds →
        </Link>
      </div>

      <div className="grid" style={{ padding: '12px 16px' }}>
        <KidHomework />
        <DuaOfTheDay />
        <HijriWidget />
        <BadgesRow />
      </div>

      <Link className="dash-btn" to="/parent">
        <div className="ic">📊</div>
        <div className="t"><b>Parent &amp; Teacher</b><span>Progress across all the worlds</span></div>
        <div className="go">›</div>
      </Link>
      <p className="note">
        Learn the Qur'an <b>backward</b>, surah by surah. Every ayah, translation and
        transliteration comes from a verified source — never AI-generated.
      </p>
    </div>
  );
}
