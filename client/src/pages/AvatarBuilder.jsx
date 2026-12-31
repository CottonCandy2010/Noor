import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { IdentityCard, MAIN_EMOJIS, SKIN_TONES, MOOD_EMOJIS, PASSION_EMOJIS, CARD_BG, earnedSymbol } from '../components/Avatar.jsx';

export default function AvatarBuilder() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [main, setMain] = useState('🧒');
  const [skin, setSkin] = useState(2);
  const [mood, setMood] = useState('✨');
  const [passion, setPassion] = useState('📖');
  const [cardBg, setCardBg] = useState('green');
  const [saving, setSaving] = useState(false);

  const previewUser = { ...user, avatar: JSON.stringify({ main, skin, mood, passion, cardBg }) };

  async function save() {
    setSaving(true);
    try {
      const d = await api.patch('/user/me', { avatar: JSON.stringify({ main, skin, mood, passion, cardBg }) });
      setUser(d.user);
      navigate('/app');
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  }

  const symbol = earnedSymbol(user);

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🎭 My Avatar</h2>
        <span className="pill">{user?.total_xp ?? 0} XP</span>
      </div>

      <div style={{ padding: '16px 16px 0' }}>
        <IdentityCard user={previewUser} size="small" />
        <p className="muted center" style={{ fontSize: 12, marginTop: 6 }}>This is your identity card!</p>
      </div>

      <div style={{ padding: '0 16px 16px' }}>
        <div className="q-prompt" style={{ fontSize: 15, marginTop: 16 }}>1 · You — who looks like you?</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {MAIN_EMOJIS.map((e) => (
            <button key={e} className="opt" style={{ fontSize: 30, padding: '8px 12px', width: 'auto', border: main === e ? '2px solid var(--emerald)' : '1.5px solid var(--sand-line)' }}
              onClick={() => setMain(e)}>{e}</button>
          ))}
        </div>
        <div className="q-prompt" style={{ fontSize: 14, marginTop: 10 }}>Skin tone (tap & hold to change)</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {SKIN_TONES.map((s, i) => (
            <button key={i} className="opt" style={{ fontSize: 26, padding: '8px 10px', width: 'auto', border: skin === i ? '2px solid var(--emerald)' : '1.5px solid var(--sand-line)' }}
              onClick={() => setSkin(i)}>{main}{s}</button>
          ))}
        </div>

        <div className="q-prompt" style={{ fontSize: 15, marginTop: 16 }}>2 · Mood</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {MOOD_EMOJIS.map((e) => (
            <button key={e} className="opt" style={{ fontSize: 26, padding: '8px 10px', width: 'auto', border: mood === e ? '2px solid var(--emerald)' : '1.5px solid var(--sand-line)' }}
              onClick={() => setMood(e)}>{e}</button>
          ))}
        </div>

        <div className="q-prompt" style={{ fontSize: 15, marginTop: 16 }}>3 · Passion</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {PASSION_EMOJIS.map((e) => (
            <button key={e} className="opt" style={{ fontSize: 26, padding: '8px 10px', width: 'auto', border: passion === e ? '2px solid var(--emerald)' : '1.5px solid var(--sand-line)' }}
              onClick={() => setPassion(e)}>{e}</button>
          ))}
        </div>

        <div className="q-prompt" style={{ fontSize: 15, marginTop: 16 }}>4 · Symbol (earned, not chosen)</div>
        <div className="center" style={{ fontSize: 40 }}>{symbol}</div>
        <p className="muted center" style={{ fontSize: 11, fontWeight: 700 }}>Your symbol upgrades automatically as you hit milestones 🌙 → ⭐ → 🏆 → 👑</p>

        <div className="q-prompt" style={{ fontSize: 15, marginTop: 16 }}>5 · Card background</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {CARD_BG.map((c) => (
            <button key={c.id} className="opt" style={{ width: 44, height: 44, padding: 0, borderRadius: 50, background: c.bg, border: cardBg === c.id ? '3px solid var(--emerald)' : '2px solid var(--sand-line)' }}
              onClick={() => setCardBg(c.id)} title={c.label} />
          ))}
        </div>

        <button className="btn block mt" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save my look 💾'}
        </button>
      </div>
    </div>
  );
}
