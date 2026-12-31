import { Link, useNavigate } from 'react-router-dom';

// Everything else lives here — the "Explore More" section (Shop, Settings, and extra worlds).
const WORLDS = [
  { emoji: '🛍️', title: 'Shop', sub: 'Spend XP on avatar items', route: '/app/shop', w: 'w-amber', custom: { background: '#F5D5E0', color: '#3D1A2A' } },
  { emoji: '⚙️', title: 'Settings', sub: 'Accessibility & insights', route: '/app/settings', w: 'w-slate' },
  { emoji: '📗', title: 'Islamic Knowledge', sub: 'Life, manners & deeper faith', route: '/app/knowledge', w: 'w-amber', custom: { background: '#F0E0A8', color: '#3D2A0A' } },
  { emoji: '🧩', title: 'Alphabet', sub: 'Alif Baa Taa', route: '/app/alphabet', w: 'w-teal' },
  { emoji: '🤲', title: 'Duas', sub: 'Daily duas & adhkar', route: '/app/duas', w: 'w-blue' },
  { emoji: '🎵', title: 'Nasheeds', sub: 'Player · Arabic & Urdu', route: '/app/nasheeds', w: 'w-slate' },
  { emoji: '💬', title: 'AI Tutor', sub: 'Ask about the Qur\u2019an', route: '/app/tutor', w: 'w-pink' },
  { emoji: '🏆', title: 'League', sub: 'Weekly leaderboard', route: '/app/league', w: 'w-purple' },
  { emoji: '🧭', title: 'Passport', sub: 'Your Hajj journey', route: '/app/passport', w: 'w-indigo' },
];

export default function MoreWorlds() {
  const navigate = useNavigate();
  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>📚 More Worlds</h2>
      </div>
      <p style={{ padding: '0 16px 4px', fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>
        All the extra adventures live here.
      </p>
      <div className="worlds">
        {WORLDS.map((w) => (
          <Link key={w.route} className={`world ${w.w}`} to={w.route} style={{ minHeight: 118, ...(w.custom || {}) }}>
            <div className="wic">{w.emoji}</div>
            <h3>{w.title}</h3>
            <p>{w.sub}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
