import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { IdentityCard } from '../components/Avatar.jsx';

// Per-item card background + border colours (each powerup/streak gets its own).
const ITEM_COLOURS = {
  heart_refill: { background: '#FFE4E4', border: '#FFB3B3' },
  streak_freeze: { background: '#E4F0FF', border: '#B3CFFF' },
  double_xp: { background: '#FFF9E4', border: '#FFE8B3' },
  hint_pack: { background: '#E4FFE8', border: '#B3FFBE' },
  time_freeze: { background: '#E4EEFF', border: '#B3C8FF' },
  mistake_shield: { background: '#F0E4FF', border: '#D4B3FF' },
  streak_repair: { background: '#FFE8E4', border: '#FFB3A0' },
  weekend_aura: { background: '#FFFBE4', border: '#FFF0B3' },
  // Avatar Upgrades
  avatar_crown: { background: '#FFF9E4', border: '#FFE8A0' },
  avatar_headphones: { background: '#E4F0FF', border: '#B3CFFF' },
  avatar_noor_badge: { background: '#F0F4FF', border: '#C8D4FF' },
  bg_emerald: { background: '#E4FFE8', border: '#A0E8B0' },
  bg_midnight: { background: '#E8E4F8', border: '#C0B0F0' },
  bg_gold: { background: '#FFF8E4', border: '#FFE090' },
  avatar_star: { background: '#FFFBE4', border: '#FFE8A0' },
  avatar_diamond: { background: '#E4F8FF', border: '#A0D8FF' },
  // App Themes
  theme_default: { background: '#F5F0E8', border: '#D4C8A8' },
  theme_ramadan: { background: '#F8F0E4', border: '#E8C880' },
  theme_garden: { background: '#E8F5E8', border: '#A8D4A8' },
  theme_ocean: { background: '#E4F0FF', border: '#A0C4E8' },
  theme_desert: { background: '#FFF4E4', border: '#E8C880' },
  theme_rose: { background: '#FFE8F0', border: '#F0B0C8' },
};

export default function Shop() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [sections, setSections] = useState([]);
  const [xp, setXp] = useState(user?.total_xp ?? 0);
  const [activeSec, setActiveSec] = useState('powerups');
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const [avatar, setAvatar] = useState({});
  const [appTheme, setAppTheme] = useState('theme_default');

  useEffect(() => {
    api.get('/shop/items').then((d) => {
      setSections(d.sections || []);
      setXp(d.xp ?? 0);
      setAvatar(d.avatar || {});
      setAppTheme(d.app_theme || 'theme_default');
    }).catch(() => {});
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }

  async function buy(item) {
    if (xp < item.price) {
      showToast('Not enough XP! Keep learning to earn more ⭐');
      return;
    }
    const confirmed = window.confirm(`Buy ${item.name} for ${item.price} XP?`);
    if (!confirmed) return;

    setBusy(item.id);
    try {
      const d = await api.post('/shop/buy', { itemId: item.id });
      setXp(d.xp ?? 0);
      setAvatar(d.avatar ? JSON.parse(d.avatar) : avatar);
      if (d.app_theme) setAppTheme(d.app_theme);
      setSections((secs) => secs.map((s) => ({
        ...s,
        items: s.items.map((i) => {
          if (i.id !== item.id) return i;
          const isConsumable = i.type === 'powerup' || i.type === 'streak';
          if (isConsumable) return { ...i, count: (i.count || 0) + (item.count || 1) };
          return { ...i, owned: true, active: true };
        }),
      })));
      const me = await api.get('/auth/me');
      setUser(me.user);
      showToast(`${item.emoji} ${item.name} purchased!`);
    } catch (e) {
      showToast(e.message);
    } finally {
      setBusy('');
    }
  }

  const current = sections.find((s) => s.id === activeSec);

  return (
    <div className="shop-page">
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app/more')}>‹</button>
        <h2>🛍️ Shop</h2>
      </div>

      {toast && <div className="alert" style={{ margin: '0 16px 10px' }}>{toast}</div>}

      {/* XP balance bar */}
      <div className="shop-xp-bar">
        <span>⭐ Your XP: {xp.toLocaleString()}</span>
        <span>🛍️ Shop</span>
      </div>

      {/* Section tabs */}
      <div className="shop-sections">
        {sections.map((s) => (
          <button
            key={s.id}
            className={`shop-section-btn ${activeSec === s.id ? 'active' : ''}`}
            onClick={() => setActiveSec(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Item grid */}
      {current && (
        <div className="shop-grid">
          {current.items.map((it) => {
            const colour = ITEM_COLOURS[it.id];
            return (
            <div key={it.id} className="shop-item" style={colour ? { background: colour.background, border: `1.5px solid ${colour.border}` } : undefined}>
              <div className="shop-item-emoji">{it.emoji}</div>
              <div className="shop-item-name">{it.name}</div>
              <div className="shop-item-desc">{it.description}</div>
              <div className="shop-item-foot">
                <span className="shop-price">⭐ {it.price} XP</span>
                {it.owned || (it.count && it.count > 0) ? (
                  <span className="shop-owned-btn">{it.active ? 'Equipped' : `Owned ✓${it.count > 0 ? ` ×${it.count}` : ''}`}</span>
                ) : (
                  <button className="shop-buy-btn" disabled={busy === it.id || xp < it.price} onClick={() => buy(it)}>
                    {busy === it.id ? '…' : 'Buy'}
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Avatar preview */}
      <div className="shop-avatar-preview">
        <div className="shop-section-title">👦 Your Avatar</div>
        <IdentityCard user={user} size="small" />
      </div>

      <p className="note">Earn XP by learning, then spend it here. Power-ups keep you going, themes make it yours.</p>
    </div>
  );
}
