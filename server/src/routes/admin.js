import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

/** GET /api/admin/overview — everything (all users + aggregate stats). */
router.get('/overview', (_req, res) => {
  const users = db.prepare(
    `SELECT id, username, email, role, age, city, country, total_xp, streak, hearts, created_at
     FROM users ORDER BY id`
  ).all();

  const stats = {
    users: users.length,
    kids: users.filter((u) => u.role === 'kid').length,
    parentsTeachers: users.filter((u) => u.role === 'parent' || u.role === 'teacher').length,
    admins: users.filter((u) => u.role === 'admin').length,
    totalXpAll: users.reduce((a, u) => a + (u.total_xp || 0), 0),
    surahs: db.prepare('SELECT COUNT(*) c FROM surahs').get().c,
    prophets: db.prepare('SELECT COUNT(*) c FROM prophets').get().c,
    names: db.prepare('SELECT COUNT(*) c FROM names_of_allah').get().c,
    parentLinks: db.prepare('SELECT COUNT(*) c FROM parent_links').get().c,
  };

  res.json({ users, stats });
});

/** GET /api/admin/analytics — product analytics for the owner. */
router.get('/analytics', (_req, res) => {
  const dau = db.prepare(
    "SELECT COUNT(*) c FROM users WHERE last_activity = date('now')"
  ).get().c;
  const mostPlayed = [
    { world: 'Hifz (surah progress rows)', value: db.prepare('SELECT COUNT(*) c FROM surah_progress').get().c },
    { world: 'Prophets', value: db.prepare('SELECT COUNT(*) c FROM prophet_progress').get().c },
    { world: '99 Names', value: db.prepare('SELECT COUNT(*) c FROM name_progress').get().c },
    { world: 'Du\'ā learned', value: db.prepare('SELECT COUNT(*) c FROM dua_progress').get().c },
  ].sort((a, b) => b.value - a.value);

  const mostMissed = db.prepare(
    `SELECT kind, ref, COUNT(*) c FROM mistakes GROUP BY kind, ref ORDER BY c DESC LIMIT 10`
  ).all();

  const badges = db.prepare('SELECT badge_key, COUNT(*) c FROM badges GROUP BY badge_key ORDER BY c DESC').all();

  res.json({
    totals: {
      users: db.prepare('SELECT COUNT(*) c FROM users').get().c,
      kids: db.prepare("SELECT COUNT(*) c FROM users WHERE role='kid'").get().c,
      dailyActiveUsers: dau,
      xpGiven: db.prepare('SELECT COALESCE(SUM(total_xp),0) s FROM users').get().s,
      badgesEarned: db.prepare('SELECT COUNT(*) c FROM badges').get().c,
      homework: db.prepare('SELECT COUNT(*) c FROM homework').get().c,
      classes: db.prepare('SELECT COUNT(*) c FROM classes').get().c,
    },
    mostPlayed,
    mostMissed,
    badges,
  });
});

/** GET /api/admin/user/:id — one user + their full progress. */
router.get('/user/:id', (req, res) => {
  const user = db.prepare(
    `SELECT id, username, email, role, age, city, country, latitude, longitude,
            total_xp, streak, hearts, theme_preference, created_at FROM users WHERE id = ?`
  ).get(Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const surahs = db.prepare(
    `SELECT s.number, s.name, s.english_name, p.memorised, p.attempts, p.correct
     FROM surah_progress p JOIN surahs s ON s.id = p.surah_id WHERE p.user_id = ?`
  ).all(user.id);
  const prophets = db.prepare(
    `SELECT pr.name_english, pp.completed, pp.stars FROM prophet_progress pp
     JOIN prophets pr ON pr.id = pp.prophet_id WHERE pp.user_id = ?`
  ).all(user.id);
  const names = db.prepare(
    `SELECT n.number, n.transliteration, np.learned FROM name_progress np
     JOIN names_of_allah n ON n.id = np.name_id WHERE np.user_id = ?`
  ).all(user.id);

  res.json({ user, surahs, prophets, names });
});

export default router;
