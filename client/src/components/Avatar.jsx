// Emoji identity card — 5 slots, 5 choices each.
// Slot1 main (skin tones) · Slot2 mood · Slot3 passion · Slot4 symbol (earned) · Slot5 card bg.

export const MAIN_EMOJIS = ['👦', '👧', '🧒', '🧕', '👳'];
export const SKIN_TONES = ['\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];

export const MOOD_EMOJIS = ['✨', '😊', '🔥', '🤲', '🧘'];
export const PASSION_EMOJIS = ['📖', '🎮', '🎨', '⚽', '🎵'];

export const CARD_BG = [
  { id: 'green', label: 'Emerald', bg: '#E8F7F2', border: '#0F8F6B' },
  { id: 'blue', label: 'Blue', bg: '#E6F0FA', border: '#2B6CB0' },
  { id: 'gold', label: 'Gold', bg: '#FBF0D9', border: '#D4922A' },
  { id: 'violet', label: 'Violet', bg: '#F0EBF8', border: '#7B52C8' },
  { id: 'midnight', label: 'Midnight', bg: '#1E2E29', border: '#2EC898' },
];

export function parseAvatar(raw) {
  try { return raw ? JSON.parse(raw) : {}; } catch (_) { return {}; }
}
export function avatarConfig(user) {
  return parseAvatar(user?.avatar);
}

// Clothes/hats picked in the Shop — layered around the face emoji.
const HAT_EMOJI = { white: '🤍', green: '💚', black: '🖤', gold: '💛', turban: '🧣' };
const CLOTHES_EMOJI = { white: '🤍', green: '💚', blue: '💙', eid: '🎉', traveller: '🎒' };

export function Avatar({ user, size = 64 }) {
  const a = avatarConfig(user);
  const hat = a.hat ? HAT_EMOJI[a.hat] : null;
  const clothes = a.clothes ? CLOTHES_EMOJI[a.clothes] : null;
  const face = a.main || '🧒';
  return (
    <span style={{ fontSize: size, lineHeight: 1, display: 'inline-block', position: 'relative' }}>
      {hat && <span style={{ position: 'absolute', top: '-0.55em', left: '50%', transform: 'translateX(-50%)', fontSize: '0.55em', lineHeight: 1 }}>{hat}</span>}
      {face}
      {clothes && <span style={{ position: 'absolute', bottom: '-0.2em', left: '50%', transform: 'translateX(-50%)', fontSize: '0.5em', lineHeight: 1 }}>{clothes}</span>}
    </span>
  );
}

// Earned symbol based on milestones (auto, not chosen).
export function earnedSymbol(user) {
  const xp = user?.total_xp ?? 0;
  const streak = user?.streak ?? 0;
  const x = { surahs: user?.surahsDone ?? 0, stories: user?.storiesDone ?? 0, names: user?.namesDone ?? 0 };
  if (x.surahs >= 114) return '🎓';
  if (xp >= 5000) return '👑';
  if (streak >= 100) return '🔥';
  if (streak >= 30) return '💎';
  if (x.names >= 99) return '✨';
  if (x.stories >= 25) return '📜';
  if (x.surahs >= 5) return '🏆';
  if (x.surahs >= 1) return '⭐';
  return '🌙';
}

export function IdentityCard({ user, size = 'full' }) {
  const a = avatarConfig(user);
  const main = a.main || '🧒';
  const skin = a.skin != null ? SKIN_TONES[a.skin] : '';
  const mood = a.mood || '✨';
  const passion = a.passion || '📖';
  const symbol = earnedSymbol(user);
  const bg = CARD_BG.find((c) => c.id === (a.cardBg || 'green')) || CARD_BG[0];
  const dark = bg.id === 'midnight';
  const text = dark ? '#EDF4F0' : 'var(--ink)';
  const sub = dark ? '#A8C4BA' : 'var(--muted)';
  const scale = size === 'small' ? 0.78 : 1;

  return (
    <div style={{ background: bg.bg, border: `2px solid ${bg.border}`, borderRadius: 24, padding: 20 * scale, textAlign: 'center', position: 'relative', maxWidth: 320, margin: '0 auto' }}>
      <span style={{ position: 'absolute', top: 12 * scale, right: 14 * scale, fontSize: 24 * scale }}>{symbol}</span>
      <div style={{ fontSize: 72 * scale, lineHeight: 1 }}>{main}{skin}</div>
      <div style={{ fontSize: 34 * scale, marginTop: 6, lineHeight: 1 }}>{mood} {passion}</div>
      <div style={{ height: 1, background: bg.border, opacity: .35, margin: '10px auto', width: '80%' }} />
      <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 700, fontSize: 17 * scale, color: text }}>{user?.username || 'Student'}</div>
      <div style={{ fontSize: 12 * scale, color: sub, fontWeight: 700 }}>⭐ {user?.total_xp ?? 0} XP{user?.streak ? ` 🔥 ${user.streak} days` : ''}</div>
    </div>
  );
}
