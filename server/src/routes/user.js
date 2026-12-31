import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireParentOrTeacher } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

/** PATCH /api/user/me — update profile fields (city, country, lat/lng, theme, age). */
router.patch('/me', (req, res) => {
  const { city, country, latitude, longitude, age, ageGroup, goal, locationPermission, theme_preference } = req.body || {};
  // WHY: camelCase from the frontend is mapped to the database's snake_case
  // column names here, so the existing /api/user/me route can save wizard answers.
  const allowed = ['city', 'country', 'latitude', 'longitude', 'age', 'ageGroup', 'goal', 'locationPermission', 'theme_preference', 'accent', 'avatar', 'difficulty'];
  const columnNames = {
    ageGroup: 'age_group',
    locationPermission: 'location_permission',
  };
  const fields = {};
  for (const key of allowed) {
    if (req.body && req.body[key] !== undefined) fields[key] = req.body[key];
  }
  if (Object.keys(fields).length === 0) return res.status(400).json({ error: 'Nothing to update.' });

  // WHY: translate the allowed camelCase keys into real column names before
  // building SQL; the param names staying the same keeps binding simple.
  const sets = Object.keys(fields).map((k) => `${columnNames[k] || k} = @${k}`).join(', ');
  db.prepare(`UPDATE users SET ${sets} WHERE id = @id`).run({ ...fields, id: req.user.id });

  const user = db.prepare(
    `SELECT id, username, email, role, age, age_group, goal, location_permission, city, country, latitude, longitude,
            total_xp, streak, hearts, theme_preference, accent, avatar, streak_freeze,
            freeze_used, last_daily, difficulty, owned_items, created_at FROM users WHERE id = ?`
  ).get(req.user.id);
  res.json({ user });
});

/** POST /api/user/link — parent/teacher links a kid account (by username). */
router.post('/link', requireParentOrTeacher, (req, res) => {
  const { username } = req.body || {};
  if (!username) return res.status(400).json({ error: 'Username required.' });
  const kid = db.prepare("SELECT id FROM users WHERE username = ? AND role = 'kid'").get(username);
  if (!kid) return res.status(404).json({ error: 'No kid account with that username.' });
  try {
    db.prepare('INSERT OR IGNORE INTO parent_links (parent_id, child_id) VALUES (?, ?)').run(req.user.id, kid.id);
    res.json({ ok: true });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: 'Already linked.' });
    throw e;
  }
});

/** GET /api/user/linked — kids linked to the current parent/teacher. */
router.get('/linked', requireParentOrTeacher, (req, res) => {
  const kids = db.prepare(
    `SELECT u.id, u.username, u.email, u.age, u.city, u.country, u.total_xp, u.streak, u.hearts
     FROM parent_links pl JOIN users u ON u.id = pl.child_id
     WHERE pl.parent_id = ? ORDER BY u.username`
  ).all(req.user.id);
  res.json({ kids });
});

export default router;
