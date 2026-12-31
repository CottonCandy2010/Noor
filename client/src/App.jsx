import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link, Navigate, useNavigate } from 'react-router-dom';
import { useTheme } from './theme.jsx';
import { useAuth } from './AuthContext.jsx';
import { api } from './api.js';
import { Avatar } from './components/Avatar.jsx';

import Landing from './pages/Landing.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Hifz from './pages/Hifz.jsx';
import SurahView from './pages/SurahView.jsx';
import Memorise from './pages/Memorise.jsx';
import Prophets from './pages/Prophets.jsx';
import ProphetView from './pages/ProphetView.jsx';
import Names from './pages/Names.jsx';
import Namaz from './pages/Namaz.jsx';
import NamazWorld from './pages/NamazWorld.jsx';
import Duas from './pages/Duas.jsx';
import Alphabet from './pages/Alphabet.jsx';
import League from './pages/League.jsx';
import Quest from './pages/Quest.jsx';
import { Wudhu, Salah } from './pages/Worship.jsx';
import Challenge from './pages/Challenge.jsx';
import BossBattle from './pages/BossBattle.jsx';
import AvatarBuilder from './pages/AvatarBuilder.jsx';
import Mistakes from './pages/Mistakes.jsx';
import Nasheeds from './pages/Nasheeds.jsx';
import Tutor from './pages/Tutor.jsx';
import Passport from './pages/Passport.jsx';
import Shop from './pages/Shop.jsx';
import Settings from './pages/Settings.jsx';
import Seerah from './pages/Seerah.jsx';
import ReviewInbox from './pages/ReviewInbox.jsx';
import ParentDashboard from './pages/ParentDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import MoreWorlds from './pages/MoreWorlds.jsx';
import Knowledge from './pages/Knowledge.jsx';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      className={`theme-pill ${theme === 'dark' ? 'dark' : 'light'}`}
      onClick={toggleTheme}
      title="Light / dark mode"
      aria-label="Toggle light/dark"
    >
      <span className="knob">{theme === 'dark' ? '🌙' : '☀️'}</span>
    </button>
  );
}

const KID_NAV = [
  { to: '/app', end: true, icon: '🏠', label: 'Home' },
  { to: '/app/hifz', end: false, icon: '📖', label: 'Learn' },
  { to: '/app/passport', end: false, icon: '🧭', label: 'Explore' },
  { to: '/app/review', end: false, icon: '📊', label: 'Progress' },
  { to: '/app/avatar', end: false, icon: '🧕', label: 'Profile' },
];

function TopBar({ user, onLogout }) {
  const navigate = useNavigate();
  const isKid = user?.role === 'kid';
  return (
    <header className="topbar">
      <NavLink to="/" className="brand">
        <span className="moon">🌙</span> Noor
      </NavLink>
      <div className="topbar-actions">
        <ThemeToggle />
        {user ? (
          <>
            {isKid && (
              <NavLink to="/app/avatar" title="My avatar" style={{ textDecoration: 'none' }}>
                <Avatar user={user} size={26} />
              </NavLink>
            )}
            <button className="icon-btn" title="Sign out" onClick={() => { onLogout(); navigate('/'); }}>🚪</button>
          </>
        ) : (
          <button className="btn secondary" style={{ padding: '7px 14px', fontSize: 13 }} onClick={() => navigate('/login')}>Sign in</button>
        )}
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav className="bottom-nav">
      {KID_NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end}>
          <span className="ic">{n.icon}</span>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

// Desktop sidebar — replaces the bottom nav on screens >1024px.
const SIDEBAR_NAV = [
  { to: '/app', end: true, icon: '🏠', label: 'Home' },
  { to: '/app/hifz', end: false, icon: '📖', label: 'Memorise' },
  { to: '/app/namaz', end: false, icon: '🕌', label: 'Prayer' },
  { to: '/app/prophets', end: false, icon: '📜', label: 'Prophets' },
  { to: '/app/names', end: false, icon: '🌟', label: '99 Names' },
  { to: '/app/knowledge', end: false, icon: '📗', label: 'Knowledge' },
  { to: '/app/alphabet', end: false, icon: '🧩', label: 'Alphabet' },
  { to: '/app/duas', end: false, icon: '🤲', label: 'Duas' },
  { to: '/app/league', end: false, icon: '🏆', label: 'League' },
  { to: '/app/quest', end: false, icon: '⚡', label: 'Quick Quest' },
  { to: '/app/nasheeds', end: false, icon: '🎵', label: 'Nasheeds' },
  { to: '/app/tutor', end: false, icon: '💬', label: 'AI Tutor' },
  { to: '/app/passport', end: false, icon: '🧭', label: 'Passport' },
  { to: '/app/more', end: false, icon: '📚', label: 'More Worlds' },
];

function Sidebar({ user, onLogout }) {
  const navigate = useNavigate();
  const isKid = user?.role === 'kid';
  return (
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="moon">🌙</span> Noor</Link>
      <nav>
        {isKid && SIDEBAR_NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}>
            <span className="ic">{n.icon}</span>{n.label}
          </NavLink>
        ))}
        {!isKid && (
          <>
            <NavLink to="/parent" end><span className="ic">📊</span>Dashboard</NavLink>
            <NavLink to="/admin" end><span className="ic">🛠️</span>Admin</NavLink>
          </>
        )}
      </nav>
      <div className="sidebar-foot">
        {user ? (
          <button className="btn secondary" style={{ width: '100%', fontSize: 13 }} onClick={() => { onLogout(); navigate('/'); }}>Sign out 🚪</button>
        ) : (
          <button className="btn" style={{ width: '100%', fontSize: 13 }} onClick={() => navigate('/login')}>Sign in</button>
        )}
      </div>
    </aside>
  );
}

// Desktop keyboard shortcuts + dynamic window title.
function useGlobalShortcuts() {
  useEffect(() => {
    function onKey(e) {
      // Only when not typing in an input/textarea.
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        // Toggle nasheed playback if one is active.
        const audio = document.querySelector('audio');
        if (audio && !audio.paused) { audio.pause(); }
        else if (audio) { audio.play().catch(() => {}); }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  // Update title to show the current world.
  useEffect(() => {
    const path = window.location.pathname;
    const map = { '/app/hifz': 'Memorise', '/app/namaz': 'Prayer', '/app/prophets': 'Prophets', '/app/names': '99 Names', '/app/duas': 'Duas', '/app/nasheeds': 'Nasheeds', '/app/alphabet': 'Alphabet' };
    const found = Object.entries(map).find(([p]) => path.startsWith(p));
    document.title = found ? `${found[1]} · Noor` : 'Noor 🌙';
  }, [window.location.pathname]);
}

function Shell() {
  const { user, loading, logout } = useAuth();
  const isKid = user?.role === 'kid';
  useGlobalShortcuts();

  // Apply the purchased shop theme (or the old card theme) to the whole app.
  useEffect(() => {
    let theme = '';
    try { theme = (JSON.parse(user?.avatar || '{}').theme) || ''; } catch (_) {}
    const appTheme = user?.app_theme || 'theme_default';
    const el = document.documentElement;
    el.classList.remove('theme-forest', 'theme-ocean', 'theme-sunset', 'theme-galaxy', 'theme-desert', 'theme-rainbow',
      'shoptheme-ramadan', 'shoptheme-garden', 'shoptheme-ocean', 'shoptheme-desert', 'shoptheme-rose');
    if (appTheme && appTheme !== 'theme_default') el.classList.add(`shoptheme-${appTheme.replace('theme_', '')}`);
    else if (theme) el.classList.add(`theme-${theme}`);
  }, [user?.avatar, user?.app_theme]);

  if (loading) return <div className="spinner" />;

  return (
    <div className="app-shell">
      {user && <Sidebar user={user} onLogout={logout} />}
      <TopBar user={user} onLogout={logout} />
      <main className={user ? '' : 'public-page'}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/more" element={<MoreWorlds />} />
          <Route path="/app/knowledge" element={<Knowledge />} />
          <Route path="/app/hifz" element={<Hifz />} />
          <Route path="/app/hifz/:number" element={<Memorise />} />
          <Route path="/app/hifz/:number/read" element={<SurahView />} />
          <Route path="/app/prophets" element={<Prophets />} />
          <Route path="/app/prophets/:id" element={<ProphetView />} />
          <Route path="/app/names" element={<Names />} />
          <Route path="/app/namaz" element={<Namaz />} />
          <Route path="/app/namazworld" element={<NamazWorld />} />
          <Route path="/app/duas" element={<Duas />} />
          <Route path="/app/alphabet" element={<Alphabet />} />
          <Route path="/app/league" element={<League />} />
          <Route path="/app/quest" element={<Quest />} />
          <Route path="/app/namaz/wudhu" element={<Wudhu />} />
          <Route path="/app/namaz/salah" element={<Salah />} />
          <Route path="/app/challenge" element={<Challenge />} />
          <Route path="/app/boss" element={<BossBattle />} />
          <Route path="/app/avatar" element={<AvatarBuilder />} />
          <Route path="/app/mistakes" element={<Mistakes />} />
          <Route path="/app/nasheeds" element={<Nasheeds />} />
          <Route path="/app/tutor" element={<Tutor />} />
          <Route path="/app/passport" element={<Passport />} />
          <Route path="/app/seerah" element={<Seerah />} />
          <Route path="/app/shop" element={<Shop />} />
          <Route path="/app/settings" element={<Settings />} />
          <Route path="/app/review" element={<ReviewInbox />} />
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {isKid && <BottomNav />}
    </div>
  );
}

export default function App() {
  return <Shell />;
}
