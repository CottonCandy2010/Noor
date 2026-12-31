import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';

const router = Router();

const VALID_ROLES = ['kid', 'parent', 'teacher'];

/** GET /api/auth/me — current session user (or 401). */
router.get('/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not signed in.' });
  res.json({ user: req.user });
});

/** POST /api/auth/register — create a new account. */
router.post('/register', (req, res) => {
  const { username, email, password, role, age, ageGroup, goal, locationPermission, city, country } = req.body || {};
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required.' });
  }
  const normalizedRole = VALID_ROLES.includes(role) ? role : 'kid';
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  if (normalizedRole === 'kid' && age == null) {
    return res.status(400).json({ error: 'Age is required for kid accounts.' });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const insert = db.prepare(
    `INSERT INTO users (username, email, password_hash, role, age, age_group, goal, location_permission, city, country, theme_preference)
     VALUES (@username, @email, @password_hash, @role, @age, @age_group, @goal, @location_permission, @city, @country, 'system')`
  );
  // node:sqlite rejects `undefined` — coerce to null for empty optional fields.
  const params = {
    username, email, password_hash,
    role: normalizedRole,
    age: age ?? null,
    // WHY: save the wizard answers straight onto the new profile so they are
    // available immediately, without needing a second update request.
    age_group: ageGroup ?? null,
    goal: goal ?? null,
    location_permission: locationPermission ?? null,
    city: city ?? null,
    country: country ?? null,
  };

  try {
    const info = insert.run(params);
    // Auto sign-in after registration.
    req.session.userId = Number(info.lastInsertRowid);
    const user = db.prepare(
      `SELECT id, username, email, role, age, age_group, goal, location_permission, city, country, total_xp, streak, hearts, theme_preference, created_at
       FROM users WHERE id = ?`
    ).get(info.lastInsertRowid);
    return res.status(201).json({ user });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Username or email already taken.' });
    }
    throw e;
  }
});

/** POST /api/auth/login — username + password (+ optional remember me). */
router.post('/login', (req, res) => {
  const { username, password, remember } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const user = db
    .prepare('SELECT * FROM users WHERE username = ? OR email = ?')
    .get(username, username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  req.session.userId = user.id;
  if (remember) req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 30; // 30 days
  else req.session.cookie.maxAge = 1000 * 60 * 60 * 8; // 8 hours

  const safe = { ...user };
  delete safe.password_hash;
  res.json({ user: safe });
});

/** POST /api/auth/logout — end the session. */
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

/**
 * POST /api/auth/guest — quick guest mode for demos/testing.
 * Reuses or creates a shared kid account and signs the visitor in.
 */
router.post('/guest', (req, res) => {
  const username = 'guest';
  let guest = db.prepare("SELECT * FROM users WHERE username = ? AND role = 'kid'").get(username);
  if (!guest) {
    const password_hash = bcrypt.hashSync('guest', 10);
    const info = db.prepare(
      `INSERT INTO users (username, email, password_hash, role, age, theme_preference)
       VALUES (?, ?, ?, 'kid', 10, 'system')`
    ).run(username, 'guest@noor.local', password_hash);
    guest = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  }
  req.session.userId = guest.id;
  const safe = { ...guest };
  delete safe.password_hash;
  res.json({ user: safe, guest: true });
});

/**
 * POST /api/auth/forgot-password
 * In production, send an email with a reset link. This scaffold validates the
 * account and returns a temporary reset token (stored on the session).
 */
router.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  const user = email ? db.prepare('SELECT id FROM users WHERE email = ?').get(email) : null;
  if (user) {
    // In a real deployment: email a signed reset link to `email`.
    req.session.resetFor = user.id;
    req.session.resetExpires = Date.now() + 15 * 60 * 1000;
  }
  // Always return the same message to avoid leaking which emails exist.
  res.json({ ok: true, message: 'If that email exists, a reset link has been sent.' });
});

/** POST /api/auth/reset-password — body: { token, newPassword } (token = reset session). */
router.post('/reset-password', (req, res) => {
  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  if (!req.session.resetFor || !req.session.resetExpires || req.session.resetExpires < Date.now()) {
    return res.status(400).json({ error: 'Reset token expired or missing.' });
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.session.resetFor);
  req.session.resetFor = null;
  req.session.resetExpires = null;
  res.json({ ok: true });
});

export default router;
