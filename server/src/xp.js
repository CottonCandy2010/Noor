// Shared XP logging + weekly league helpers.
import { db } from './db.js';

/** Log an XP event (for the weekly league). */
export function logXp(userId, amount) {
  if (!amount || amount <= 0) return;
  db.prepare('INSERT INTO xp_events (user_id, amount) VALUES (?, ?)').run(userId, Math.round(amount));
}

/** Monday of the current week (UTC). */
export function weekStart() {
  const d = new Date();
  const day = (d.getUTCDay() + 6) % 7; // 0 = Monday
  d.setUTCDate(d.getUTCDate() - day);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Weekly XP earned by a user since Monday. */
export function weeklyXp(userId) {
  const start = weekStart();
  const row = db.prepare('SELECT COALESCE(SUM(amount),0) s FROM xp_events WHERE user_id = ? AND created_at >= ?').get(userId, start);
  return row?.s || 0;
}
