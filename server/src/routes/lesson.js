import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';
import { logXp } from '../xp.js';

const router = Router();
router.use(requireAuth);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function addDays(iso, days) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function earnXp(userId, xp, heartsDelta = 0) {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const today = todayStr();
  let streak = u.streak;
  if (u.last_activity !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (u.last_activity === yesterday) streak = u.streak + 1;
    else if (u.streak_freeze > 0 && u.freeze_used !== today) {
      db.prepare('UPDATE users SET streak_freeze = streak_freeze - 1, freeze_used = ? WHERE id = ?').run(today, userId);
      streak = u.streak;
    } else streak = 1;
  }
  const hearts = Math.max(0, Math.min(5, u.hearts + (heartsDelta || 0)));
  const total_xp = Math.max(0, u.total_xp + (xp || 0));
  db.prepare('UPDATE users SET total_xp = ?, streak = ?, last_activity = ?, hearts = ? WHERE id = ?')
    .run(total_xp, streak, today, hearts, userId);
  logXp(userId, xp);
  return { total_xp, streak, hearts };
}

function getStage(userId, surahId) {
  const row = db.prepare('SELECT stage, best_accuracy FROM surah_progress WHERE user_id = ? AND surah_id = ?').get(userId, surahId);
  return row ? { stage: row.stage || 0, bestAccuracy: row.best_accuracy || 0 } : { stage: 0, bestAccuracy: 0 };
}

/** Unlock status: surah N unlocks when the next-higher surah (N+1) reaches stage 3. */
function unlockInfo(userId, surahId) {
  // Backward method: you start at 114. Surah N is unlocked if N==114 OR N+1 is at stage>=3.
  if (surahId === 114) return { unlocked: true };
  const next = db.prepare('SELECT stage FROM surah_progress WHERE user_id = ? AND surah_id = ?').get(userId, surahId + 1);
  return { unlocked: (next && next.stage >= 3) || false };
}

/** GET /api/lesson/:surah — current stage, hearts, streak, unlock, due reviews. */
router.get('/:surah', requireKid, (req, res) => {
  const surahId = Number(req.params.surah);
  const { stage, bestAccuracy } = getStage(req.user.id, surahId);
  const { unlocked } = unlockInfo(req.user.id, surahId);
  const due = db.prepare(
    'SELECT COUNT(*) c FROM review_schedule WHERE user_id = ? AND surah_id = ? AND due_date <= ?'
  ).get(req.user.id, surahId, todayStr()).c;
  res.json({
    stage,
    bestAccuracy,
    unlocked,
    hearts: req.user.hearts,
    streak: req.user.streak,
    totalXp: req.user.total_xp,
    dueReviews: due,
    difficulty: req.user.difficulty || 'standard',
  });
});

/**
 * POST /api/lesson/complete-stage  { surahId, stage, accuracy, xp }
 * Called when a kid passes a stage. Advances stage, awards XP, unlocks next surah.
 * Returns updated state + whether the next surah just unlocked.
 */
router.post('/complete-stage', requireKid, (req, res) => {
  const { surahId, stage, accuracy = 0, xp = 0 } = req.body || {};
  const existing = db.prepare('SELECT * FROM surah_progress WHERE user_id = ? AND surah_id = ?').get(req.user.id, surahId);
  const newStage = Math.max(existing?.stage || 0, Math.min(5, Number(stage) || 0));
  const bestAcc = Math.max(existing?.best_accuracy || 0, Number(accuracy) || 0);

  // Build the memorised flag from stage: reaching stage 5 counts as memorised.
  const memorised = newStage >= 5 ? 2 : (existing?.memorised || (newStage >= 3 ? 1 : 0));

  if (existing) {
    db.prepare('UPDATE surah_progress SET stage = ?, best_accuracy = ?, memorised = ? WHERE id = ?')
      .run(newStage, bestAcc, memorised, existing.id);
  } else {
    db.prepare('INSERT INTO surah_progress (user_id, surah_id, stage, best_accuracy, memorised) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, surahId, newStage, bestAcc, memorised);
  }

  const xpResult = earnXp(req.user.id, Number(xp) || 0);

  // Check if this unlocked the next (lower-numbered) surah.
  const nextUnlocked = surahId > 1 && newStage >= 3
    ? (db.prepare('SELECT stage FROM surah_progress WHERE user_id=? AND surah_id=?').get(req.user.id, surahId - 1)?.stage || 0) < 1
    : false;

  res.json({ ...xpResult, stage: newStage, bestAccuracy: bestAcc, nextUnlocked });
});

// Shared SM-2 update.
function sm2(userId, surahId, ayahIndex, quality) {
  const row = db.prepare('SELECT * FROM review_schedule WHERE user_id = ? AND surah_id = ? AND ayah_index = ?')
    .get(userId, surahId, ayahIndex);
  const q = Math.max(0, Math.min(5, Number(quality)));
  let reps, interval, ease, due;
  if (q < 3) {
    reps = 0; interval = 0; ease = row?.ease_factor || 2.5; due = todayStr();
  } else {
    reps = (row?.repetitions || 0) + 1;
    ease = Math.max(1.3, (row?.ease_factor || 2.5) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.round((row?.interval_days || 6) * ease);
    due = addDays(todayStr(), interval);
  }
  if (row) {
    db.prepare('UPDATE review_schedule SET interval_days=?, ease_factor=?, repetitions=?, due_date=?, last_quality=? WHERE id=?')
      .run(interval, ease, reps, due, q, row.id);
  } else {
    db.prepare('INSERT INTO review_schedule (user_id, surah_id, ayah_index, interval_days, ease_factor, repetitions, due_date, last_quality) VALUES (?,?,?,?,?,?,?,?)')
      .run(userId, surahId, ayahIndex, interval, ease, reps, due, q);
  }
  return { due, interval, reps };
}

/** POST /api/lesson/answer — record an answer for SM-2 scheduling. */
router.post('/answer', requireKid, (req, res) => {
  const { surahId, ayahIndex, quality } = req.body || {};
  if (quality == null) return res.status(400).json({ error: 'quality required.' });
  res.json(sm2(req.user.id, surahId, ayahIndex, quality));
});

/** GET /api/lesson/review — the daily review inbox: 5 due ayahs across the kid's surahs. */
router.get('/review/inbox', requireKid, (req, res) => {
  const due = db.prepare(
    `SELECT rs.surah_id, rs.ayah_index, s.number, s.name, s.english_name
     FROM review_schedule rs JOIN surahs s ON s.id = rs.surah_id
     WHERE rs.user_id = ? AND rs.due_date <= ? ORDER BY rs.due_date LIMIT 5`
  ).all(req.user.id, todayStr());
  res.json({ cards: due });
});

/** POST /api/lesson/review/answer — record a review answer (reuses SM-2). */
router.post('/review/answer', requireKid, (req, res) => {
  const { surahId, ayahIndex, quality } = req.body || {};
  if (quality == null) return res.status(400).json({ error: 'quality required.' });
  res.json(sm2(req.user.id, surahId, ayahIndex, quality));
});

export default router;
