import { Router } from 'express';
import { db } from '../db.js';
import { requireKid } from '../middleware/auth.js';

const router = Router();
const MAX_HEARTS = 5;
const REFILL_MS = 30 * 60 * 1000; // 1 heart per 30 minutes
const REFILL_XP = 350;

// Parse the powerups JSON array into an object of { id: count }.
function parsePowerups(raw) {
  let arr = [];
  try { arr = JSON.parse(raw || '[]'); } catch (_) { }
  const map = {};
  for (const id of arr) map[id] = (map[id] || 0) + 1;
  return map;
}

// Apply natural heart refill (1 per 30 min since last heart was lost).
function applyNaturalRefill(user) {
  if (user.hearts >= MAX_HEARTS) return user.hearts;
  if (!user.last_heart_loss) return user.hearts;
  const since = Date.now() - new Date(user.last_heart_loss).getTime();
  const refilled = Math.floor(since / REFILL_MS);
  if (refilled <= 0) return user.hearts;
  const hearts = Math.min(MAX_HEARTS, user.hearts + refilled);
  db.prepare('UPDATE users SET hearts = ? WHERE id = ?').run(hearts, user.id);
  return hearts;
}

/** GET /api/hearts — current hearts + whether a refill is available. */
router.get('/', requireKid, (req, res) => {
  const hearts = applyNaturalRefill(req.user);
  const nextRefill = hearts >= MAX_HEARTS
    ? null
    : new Date((req.user.last_heart_loss ? new Date(req.user.last_heart_loss).getTime() : Date.now()) + REFILL_MS).toISOString();
  res.json({ hearts, max: MAX_HEARTS, nextRefill, refillXp: REFILL_XP, xp: req.user.total_xp });
});

/** POST /api/hearts/lose  { useMistakeShield? } — lose one heart (or consume a shield). */
router.post('/lose', requireKid, (req, res) => {
  // If the kid has a mistake shield powerup, consume it instead of losing a heart.
  const powerups = parsePowerups(req.user.powerups);
  if (powerups['mistake_shield'] > 0) {
    let arr = [];
    try { arr = JSON.parse(req.user.powerups || '[]'); } catch (_) { }
    const idx = arr.indexOf('mistake_shield');
    if (idx >= 0) arr.splice(idx, 1);
    db.prepare('UPDATE users SET powerups = ? WHERE id = ?').run(JSON.stringify(arr), req.user.id);
    return res.json({ hearts: req.user.hearts, max: MAX_HEARTS, shielded: true, outOfHearts: false });
  }

  const hearts = Math.max(0, req.user.hearts - 1);
  const now = new Date().toISOString();
  db.prepare('UPDATE users SET hearts = ?, last_heart_loss = ? WHERE id = ?').run(hearts, now, req.user.id);
  res.json({ hearts, max: MAX_HEARTS, shielded: false, outOfHearts: hearts === 0, lastHeartLoss: now });
});

/** POST /api/hearts/refill — spend XP for an instant full refill. */
router.post('/refill', requireKid, (req, res) => {
  if (req.user.total_xp < REFILL_XP) {
    return res.status(400).json({ error: `Not enough XP — you need ${REFILL_XP}.` });
  }
  db.prepare('UPDATE users SET total_xp = total_xp - ?, hearts = ?, last_heart_loss = NULL WHERE id = ?')
    .run(REFILL_XP, MAX_HEARTS, req.user.id);
  res.json({ hearts: MAX_HEARTS, max: MAX_HEARTS, xp: req.user.total_xp - REFILL_XP, refillXp: REFILL_XP });
});

export default router;
