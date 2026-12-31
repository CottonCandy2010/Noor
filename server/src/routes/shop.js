import { Router } from 'express';
import { db } from '../db.js';
import { requireKid } from '../middleware/auth.js';

const router = Router();

// ---- Shop catalogue — four meaningful sections ----
// SECTION 1: POWER-UPS 🔋 (consumables with real gameplay value)
const SHOP_POWERUPS = [
  { id: 'heart_refill', name: 'Heart Refill', description: 'Instantly restore all 5 hearts', emoji: '❤️', price: 350, type: 'powerup', effect: 'hearts' },
  { id: 'streak_freeze', name: 'Streak Freeze', description: 'Protect your streak for one day if you miss', emoji: '🧊', price: 200, type: 'powerup', effect: 'freeze', maxOwned: 3 },
  { id: 'double_xp', name: 'Double XP — 1 hour', description: 'Earn 2x XP for your next 60 minutes', emoji: '⚡', price: 500, type: 'powerup', effect: 'double_xp' },
  { id: 'hint_pack', name: 'Hint Pack x5', description: '5 AI hints to use in any lesson', emoji: '💡', price: 300, type: 'powerup', effect: 'hints', count: 5 },
  { id: 'time_freeze', name: 'Timer Freeze', description: 'Pause the timer in timed challenges', emoji: '⏸️', price: 250, type: 'powerup', effect: 'timer_freeze' },
  { id: 'mistake_shield', name: 'Mistake Shield', description: 'Next wrong answer costs no heart', emoji: '🛡️', price: 150, type: 'powerup', effect: 'shield' },
];

// SECTION 2: AVATAR UPGRADES 🧕
const SHOP_AVATAR = [
  { id: 'avatar_crown', name: 'Crown Badge 👑', description: 'Unlock the 👑 symbol slot for your avatar', emoji: '👑', price: 500, type: 'avatar', unlocks: 'symbol_crown', apply: { symbol: 'crown' } },
  { id: 'avatar_headphones', name: 'Headphones 🎧', description: 'Unlock the 🎧 accessory for your avatar', emoji: '🎧', price: 300, type: 'avatar', unlocks: 'accessory_headphones', apply: { accessory: 'headphones' } },
  { id: 'avatar_noor_badge', name: 'Noor Badge 🌙', description: 'The official Noor learner badge', emoji: '🌙', price: 100, type: 'avatar', unlocks: 'badge_noor', apply: { badge: 'noor' } },
  { id: 'bg_emerald', name: 'Emerald Card 💚', description: 'Emerald green avatar card background', emoji: '💚', price: 200, type: 'avatar', unlocks: 'bg_emerald', apply: { cardBg: 'blue' } },
  { id: 'bg_midnight', name: 'Midnight Card 🌌', description: 'Deep midnight avatar card background', emoji: '🌌', price: 400, type: 'avatar', unlocks: 'bg_midnight', apply: { cardBg: 'midnight' } },
  { id: 'bg_gold', name: 'Gold Card ✨', description: 'Shimmering gold avatar card background', emoji: '✨', price: 600, type: 'avatar', unlocks: 'bg_gold', apply: { cardBg: 'gold' } },
  { id: 'avatar_star', name: 'Star Collector ⭐', description: 'Unlock the ⭐ symbol for your avatar', emoji: '⭐', price: 150, type: 'avatar', unlocks: 'symbol_star', apply: { symbol: 'star' } },
  { id: 'avatar_diamond', name: 'Diamond 💎', description: 'Ultra rare — the 💎 symbol slot', emoji: '💎', price: 1500, type: 'avatar', unlocks: 'symbol_diamond', apply: { symbol: 'diamond' }, rare: true },
];

// SECTION 3: APP THEMES 🎨
const SHOP_THEMES = [
  { id: 'theme_default', name: 'Noor Classic', description: 'The original warm parchment theme', emoji: '🌙', price: 0, type: 'theme', apply: { app_theme: 'theme_default' }, owned: true },
  { id: 'theme_ramadan', name: 'Ramadan Gold', description: 'Deep purple and gold — Ramadan vibes', emoji: '🌙✨', price: 800, type: 'theme', apply: { app_theme: 'theme_ramadan' } },
  { id: 'theme_garden', name: 'Garden of Jannah', description: 'Soft greens and florals', emoji: '🌿', price: 600, type: 'theme', apply: { app_theme: 'theme_garden' } },
  { id: 'theme_ocean', name: 'Ocean Calm', description: 'Cool blues and teals', emoji: '🌊', price: 600, type: 'theme', apply: { app_theme: 'theme_ocean' } },
  { id: 'theme_desert', name: 'Desert Sun', description: 'Warm amber and sand tones', emoji: '🏜️', price: 600, type: 'theme', apply: { app_theme: 'theme_desert' } },
  { id: 'theme_rose', name: 'Rose Dusk', description: 'Soft pinks and mauves', emoji: '🌸', price: 700, type: 'theme', apply: { app_theme: 'theme_rose' } },
];

// SECTION 4: STREAK BONUSES 🔥
const SHOP_STREAK = [
  { id: 'streak_repair', name: 'Streak Repair', description: 'Missed yesterday? Restore your streak now', emoji: '🔥', price: 500, type: 'streak', effect: 'repair' },
  { id: 'streak_freeze_pack', name: 'Freeze Pack x3', description: '3 streak freezes in one go — save money', emoji: '🧊🧊🧊', price: 500, type: 'streak', effect: 'freeze', count: 3 },
  { id: 'weekend_aura', name: 'Weekend Aura', description: 'Streak does not break on weekends', emoji: '☀️', price: 1000, type: 'streak', effect: 'weekend_aura' },
];

const ALL_ITEMS = [...SHOP_POWERUPS, ...SHOP_AVATAR, ...SHOP_THEMES, ...SHOP_STREAK];

function parsePowerups(raw) {
  let arr = [];
  try { arr = JSON.parse(raw || '[]'); } catch (_) { }
  const map = {};
  for (const id of arr) map[id] = (map[id] || 0) + 1;
  return map;
}

function parseOwned(raw) {
  try { return JSON.parse(raw || '[]'); } catch (_) { return []; }
}

/** GET /api/shop/items — the catalogue grouped into the four sections + balance + state. */
router.get('/items', requireKid, (req, res) => {
  const owned = parseOwned(req.user.owned_items);
  const powerups = parsePowerups(req.user.powerups);
  const avatar = {};
  try { Object.assign(avatar, JSON.parse(req.user.avatar || '{}')); } catch (_) { }

  const decorate = (items) => items.map((i) => {
    let ownedFlag = owned.includes(i.id);
    if (i.id === 'theme_default') ownedFlag = true;
    // Avatar items are "active" if their apply value matches the avatar config.
    let active = false;
    if (i.apply) {
      const k = Object.keys(i.apply)[0];
      if (k === 'app_theme') active = (req.user.app_theme || 'theme_default') === i.apply[k];
      else active = avatar[k] === i.apply[k];
    }
    return { ...i, owned: ownedFlag, active, count: powerups[i.id] || 0 };
  });

  res.json({
    sections: [
      { id: 'powerups', label: 'Power-ups 🔋', items: decorate(SHOP_POWERUPS) },
      { id: 'avatar', label: 'Avatar Upgrades 🧕', items: decorate(SHOP_AVATAR) },
      { id: 'themes', label: 'App Themes 🎨', items: decorate(SHOP_THEMES) },
      { id: 'streak', label: 'Streak Bonuses 🔥', items: decorate(SHOP_STREAK) },
    ],
    xp: req.user.total_xp,
    hearts: req.user.hearts,
    avatar,
    app_theme: req.user.app_theme || 'theme_default',
  });
});

/** POST /api/shop/buy  { itemId } — spend XP and apply the item's effect. */
router.post('/buy', requireKid, (req, res) => {
  const { itemId } = req.body || {};
  const item = ALL_ITEMS.find((i) => i.id === itemId);
  if (!item) return res.status(400).json({ error: 'Unknown item.' });

  const owned = parseOwned(req.user.owned_items);
  const powerups = parsePowerups(req.user.powerups);
  const xp = req.user.total_xp || 0;

  // Repeated consumables are allowed up to maxOwned; unlimited powerups just stack.
  const isConsumable = item.type === 'powerup' || item.type === 'streak';
  if (!isConsumable && owned.includes(item.id)) {
    return res.status(400).json({ error: 'You already own this.' });
  }
  if (item.maxOwned && (powerups[item.id] || 0) >= item.maxOwned) {
    return res.status(400).json({ error: 'You already have the max of this.' });
  }
  if (xp < item.price) {
    return res.status(400).json({ error: `Need ${item.price} XP — you have ${xp}.` });
  }

  // Apply the effect.
  if (item.effect === 'hearts') {
    db.prepare('UPDATE users SET hearts = 5, last_heart_loss = NULL WHERE id = ?').run(req.user.id);
  } else if (item.effect === 'freeze') {
    db.prepare('UPDATE users SET streak_freeze = streak_freeze + ? WHERE id = ?').run(item.count || 1, req.user.id);
  } else if (item.effect === 'double_xp') {
    const until = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    db.prepare('UPDATE users SET xp_multiplier_until = ? WHERE id = ?').run(until, req.user.id);
  } else if (item.effect === 'shield' || item.effect === 'hints' || item.effect === 'timer_freeze') {
    // Add the powerup token to the powerups array (count stacked).
    let arr = [];
    try { arr = JSON.parse(req.user.powerups || '[]'); } catch (_) { }
    for (let i = 0; i < (item.count || 1); i++) arr.push(item.id);
    db.prepare('UPDATE users SET powerups = ? WHERE id = ?').run(JSON.stringify(arr), req.user.id);
  } else if (item.effect === 'repair') {
    // Streak repair: restore to at least the previous day's streak.
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const prev = db.prepare("SELECT streak FROM xp_events WHERE user_id=? AND created_at < ? ORDER BY created_at DESC LIMIT 1")
      .get(req.user.id, todayStr());
    const restored = Math.max(req.user.streak || 0, prev?.streak || req.user.streak || 0);
    db.prepare("UPDATE users SET streak = ? WHERE id = ?").run(Math.max(1, restored), req.user.id);
  } else if (item.effect === 'weekend_aura') {
    db.prepare('UPDATE users SET weekend_aura = 1 WHERE id = ?').run(req.user.id);
  } else if (item.apply) {
    // Avatar or theme apply.
    if (item.apply.app_theme) {
      db.prepare('UPDATE users SET app_theme = ? WHERE id = ?').run(item.apply.app_theme, req.user.id);
    } else {
      let avatar = {};
      try { avatar = JSON.parse(req.user.avatar || '{}'); } catch (_) { }
      Object.assign(avatar, item.apply);
      db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(JSON.stringify(avatar), req.user.id);
    }
  }

  // Record ownership (consumables that stack are tracked via powerups; still mark owned).
  if (!owned.includes(item.id)) {
    owned.push(item.id);
    db.prepare('UPDATE users SET owned_items = ?, total_xp = ? WHERE id = ?')
      .run(JSON.stringify(owned), xp - item.price, req.user.id);
  } else {
    db.prepare('UPDATE users SET total_xp = ? WHERE id = ?').run(xp - item.price, req.user.id);
  }

  const u = db.prepare('SELECT total_xp, streak, streak_freeze, hearts, avatar, powerups, app_theme FROM users WHERE id = ?').get(req.user.id);
  res.json({ ok: true, item, xp: u.total_xp, streak_freeze: u.streak_freeze, hearts: u.hearts, owned_items: owned, avatar: u.avatar, app_theme: u.app_theme });
});

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default router;
