import { db } from '../db.js';

/** Attach the current user (from session) to req if logged in. */
export function loadUser(req, _res, next) {
  if (req.session && req.session.userId) {
    const user = db
      .prepare(
        `SELECT id, username, email, role, age, city, country,
                latitude, longitude, total_xp, streak, hearts, theme_preference, accent,
                avatar, streak_freeze, freeze_used, last_daily, difficulty, owned_items,
                last_heart_loss, powerups, app_theme, xp_multiplier_until, weekend_aura, created_at
         FROM users WHERE id = ?`
      )
      .get(req.session.userId);
    if (user) {
      // Attach milestone counts for the earned avatar symbol.
      const surahsDone = db.prepare(
        'SELECT COUNT(*) c FROM surah_progress WHERE user_id=? AND (confidence>=3 OR memorised>=2)'
      ).get(user.id).c;
      const storiesDone = db.prepare('SELECT COUNT(*) c FROM prophet_progress WHERE user_id=? AND completed=1').get(user.id).c;
      const namesDone = db.prepare('SELECT COUNT(*) c FROM name_progress WHERE user_id=? AND learned=1').get(user.id).c;
      req.user = { ...user, surahsDone, storiesDone, namesDone };
      req.isAdmin = user.role === 'admin';
    }
  }
  next();
}

/** Require any authenticated user. */
export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
  next();
}

/** Require a kid account. */
export function requireKid(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
  if (req.user.role !== 'kid') return res.status(403).json({ error: 'Kid account required.' });
  next();
}

/** Require parent or teacher. */
export function requireParentOrTeacher(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
  if (req.user.role !== 'parent' && req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Parent/teacher account required.' });
  }
  next();
}

/** Require admin. */
export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  next();
}

/**
 * Serve a kid's data only if the requester owns it (kid self) or is the
 * linked parent/teacher or an admin. Returns the kid row or null.
 */
export function canAccessChild(requesterId, childId) {
  if (childId === requesterId) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(childId);
  }
  const link = db
    .prepare('SELECT 1 FROM parent_links WHERE parent_id = ? AND child_id = ?')
    .get(requesterId, childId);
  if (link) return db.prepare('SELECT * FROM users WHERE id = ?').get(childId);

  const requester = db.prepare('SELECT role FROM users WHERE id = ?').get(requesterId);
  if (requester && requester.role === 'admin') {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(childId);
  }
  return null;
}
