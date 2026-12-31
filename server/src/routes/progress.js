import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid, canAccessChild } from '../middleware/auth.js';
import { logXp } from '../xp.js';

const router = Router();
router.use(requireAuth);

// --- Gamification helpers ---------------------------------------------------
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

/** Add XP to a user and maintain the daily streak. Returns updated totals. */
function earnXp(userId, xp, heartsDelta = 0) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const today = todayStr();
  let streak = user.streak;
  if (user.last_activity !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (user.last_activity === yesterday) {
      streak = user.streak + 1;
    } else if (user.streak_freeze > 0 && user.freeze_used !== today) {
      // Consume a streak freeze to preserve the current streak.
      streak = user.streak;
      db.prepare('UPDATE users SET streak_freeze = streak_freeze - 1, freeze_used = ? WHERE id = ?')
        .run(today, userId);
    } else {
      streak = 1;
    }
  }
  const hearts = Math.max(0, Math.min(5, user.hearts + (heartsDelta || 0)));
  const total_xp = Math.max(0, user.total_xp + (xp || 0));
  db.prepare(
    `UPDATE users SET total_xp = ?, streak = ?, last_activity = ?, hearts = ? WHERE id = ?`
  ).run(total_xp, streak, today, hearts, userId);
  logXp(userId, xp);
  return { total_xp, streak, hearts };
}

// --- Overview (the "four worlds") -------------------------------------------
/** GET /api/progress/overview — a kid's progress across all four worlds. */
router.get('/overview', (req, res) => {
  const uid = req.user.id;

  const surahDone = db.prepare(
    'SELECT COUNT(*) c FROM surah_progress WHERE user_id = ? AND (confidence >= 3 OR memorised >= 2)'
  ).get(uid).c;
  const surahTotal = db.prepare('SELECT COUNT(*) c FROM surahs').get().c;

  const prophetsDone = db.prepare(
    'SELECT COUNT(*) c FROM prophet_progress WHERE user_id = ? AND completed = 1'
  ).get(uid).c;
  const prophetsTotal = db.prepare('SELECT COUNT(*) c FROM prophets').get().c;

  const namesDone = db.prepare(
    'SELECT COUNT(*) c FROM name_progress WHERE user_id = ? AND learned = 1'
  ).get(uid).c;
  const namesTotal = db.prepare('SELECT COUNT(*) c FROM names_of_allah').get().c;

  const dueSurahs = db.prepare(
    `SELECT s.* FROM surah_progress p JOIN surahs s ON s.id = p.surah_id
     WHERE p.user_id = ? AND p.memorised BETWEEN 1 AND 2
       AND (p.next_review IS NULL OR p.next_review <= ?)`
  ).all(uid, todayStr());

  res.json({
    user: { total_xp: req.user.total_xp, streak: req.user.streak, hearts: req.user.hearts },
    worlds: {
      hifz: { label: 'Hifz World', total: surahTotal, done: surahDone, dueReviews: dueSurahs.length },
      prophets: { label: 'Prophets World', total: prophetsTotal, done: prophetsDone },
      names: { label: 'Names of Allah', total: namesTotal, done: namesDone },
      namaz: { label: 'Namaz World', total: 5, done: 0 }, // 5 daily prayers
    },
  });
});

// --- Earn XP / hearts -------------------------------------------------------
/** POST /api/progress/earn  { xp, hearts } */
router.post('/earn', (req, res) => {
  const { xp = 0, hearts = 0 } = req.body || {};
  const result = earnXp(req.user.id, xp, hearts);
  res.json(result);
});

/**
 * GET /api/progress/insights — a simple, kid-friendly snapshot of the whole
 * app's learning community (empowering, simple terms — not the advanced admin panel).
 */
router.get('/insights', (req, res) => {
  const totalKids = db.prepare("SELECT COUNT(*) c FROM users WHERE role='kid'").get().c;
  const dailyActive = db.prepare(
    "SELECT COUNT(*) c FROM users WHERE role='kid' AND last_activity = date('now')"
  ).get().c;

  const worldCounts = [
    { key: 'Surah Memorising', value: db.prepare('SELECT COUNT(*) c FROM surah_progress').get().c },
    { key: 'Prophet Stories', value: db.prepare('SELECT COUNT(*) c FROM prophet_progress').get().c },
    { key: '99 Names', value: db.prepare('SELECT COUNT(*) c FROM name_progress').get().c },
    { key: 'Duas', value: db.prepare('SELECT COUNT(*) c FROM dua_progress').get().c },
  ].sort((a, b) => b.value - a.value);
  const mostPlayed = worldCounts[0]?.key || 'Surah Memorising';

  const totalQuestions = db.prepare('SELECT COUNT(*) c FROM mistakes').get().c;
  const mostMissed = db.prepare(
    `SELECT COALESCE(ref, kind) label, COUNT(*) c FROM mistakes GROUP BY kind, ref ORDER BY c DESC LIMIT 3`
  ).all();

  res.json({
    totalKids,
    dailyActive,
    mostPlayed,
    totalQuestions,
    mostMissed: mostMissed.map((m) => m.label),
  });
});

// --- Surah (Hifz) progress + spaced repetition ------------------------------
/** Tier a stamp from a quiz score (60-79 bronze, 80-89 silver, 90-100 gold). */
function tierFromRate(rate) {
  if (rate >= 0.9) return 'gold';
  if (rate >= 0.8) return 'silver';
  if (rate >= 0.6) return 'bronze';
  return null;
}

/** GET /api/progress/surah — the kid's surah memorisation states. */
router.get('/surah', (_req, res) => {
  const rows = db.prepare(
    `SELECT p.surah_id, p.memorised, p.confidence, p.attempts, p.correct, p.last_review, p.next_review, p.stamp_tier
     FROM surah_progress p WHERE p.user_id = ?`
  ).all(_req.user.id);
  res.json({ progress: rows });
});

/**
 * POST /api/progress/surah/confidence  { surahId }
 * Cycles a surah's confidence: 0 none -> 1 shaky -> 2 okay -> 3 confident -> 0.
 */
router.post('/surah/confidence', requireKid, (req, res) => {
  const { surahId } = req.body || {};
  const surah = db.prepare('SELECT id FROM surahs WHERE id = ?').get(surahId);
  if (!surah) return res.status(400).json({ error: 'Invalid surah.' });
  const row = db.prepare('SELECT id, confidence FROM surah_progress WHERE user_id = ? AND surah_id = ?')
    .get(req.user.id, surahId);
  const next = row ? (row.confidence + 1) % 4 : 1;
  if (row) {
    db.prepare('UPDATE surah_progress SET confidence = ? WHERE id = ?').run(next, row.id);
  } else {
    db.prepare('INSERT INTO surah_progress (user_id, surah_id, confidence) VALUES (?, ?, ?)')
      .run(req.user.id, surahId, next);
  }
  // Small XP nudge on marking progress (only on up-cycles).
  const xp = { 1: 5, 2: 10, 3: 15 }[next] || 0;
  const result = xp ? earnXp(req.user.id, xp) : { total_xp: req.user.total_xp, streak: req.user.streak, hearts: req.user.hearts };
  res.json({ surahId, confidence: next, ...result });
});

/**
 * POST /api/progress/surah  { surahId, correct, total, memorised? }
 * Updates attempts/correct and schedules the next review (spaced repetition):
 *  - correct => short interval
 *  - all correct + memorised flag => mark memorised
 */
router.post('/surah', requireKid, (req, res) => {
  const { surahId, correct = 0, total = 1, memorised } = req.body || {};
  const surah = db.prepare('SELECT id FROM surahs WHERE id = ?').get(surahId);
  if (!surah) return res.status(400).json({ error: 'Invalid surah.' });

  const existing = db
    .prepare('SELECT * FROM surah_progress WHERE user_id = ? AND surah_id = ?')
    .get(req.user.id, surahId);

  const nextReview = () => {
    const rate = total ? correct / total : 0;
    if (rate >= 1) return new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10); // 3 days
    if (rate >= 0.5) return new Date(Date.now() + 1 * 86400000).toISOString().slice(0, 10); // 1 day
    return new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 10); // later today
  };
  const today = todayStr();
  const newMemorised = memorised ? 2 : (existing?.memorised || (total && correct >= total ? 1 : 0));

  // Passport stamp tier from the best score on this surah.
  const rate = total ? correct / total : 0;
  const newTier = tierFromRate(rate);
  const bestTier = (existing?.stamp_tier && existing.stamp_tier !== 'bronze') ? existing.stamp_tier : (newTier || existing?.stamp_tier || null);
  const tierRank = { gold: 3, silver: 2, bronze: 1 };
  const finalTier =
    bestTier && newTier && tierRank[newTier] > tierRank[bestTier] ? newTier
    : (bestTier || newTier || null);

  if (existing) {
    db.prepare(
      `UPDATE surah_progress SET attempts = ?, correct = ?, memorised = ?,
              last_review = ?, next_review = ?, stamp_tier = ? WHERE id = ?`
    ).run(existing.attempts + 1, existing.correct + correct, newMemorised, today, nextReview(), finalTier, existing.id);
  } else {
    db.prepare(
      `INSERT INTO surah_progress (user_id, surah_id, attempts, correct, memorised, last_review, next_review, stamp_tier)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(req.user.id, surahId, 1, correct, newMemorised, today, nextReview(), finalTier);
  }

  const result = earnXp(req.user.id, total ? 10 + correct * 2 : 5, correct > 0 ? 0 : -1);
  res.json({ ...result, stampTier: finalTier });
});

// --- Prophet progress -------------------------------------------------------
/** GET /api/progress/prophet — completed prophets. */
router.get('/prophet', (req, res) => {
  const rows = db.prepare(
    'SELECT prophet_id, completed, stars FROM prophet_progress WHERE user_id = ?'
  ).all(req.user.id);
  res.json({ progress: rows });
});

/** POST /api/progress/prophet  { prophetId, stars (0-3) } */
router.post('/prophet', requireKid, (req, res) => {
  const { prophetId, stars = 3 } = req.body || {};
  const prophet = db.prepare('SELECT id FROM prophets WHERE id = ?').get(prophetId);
  if (!prophet) return res.status(400).json({ error: 'Invalid prophet.' });
  db.prepare(
    `INSERT INTO prophet_progress (user_id, prophet_id, completed, stars) VALUES (?, ?, 1, ?)
     ON CONFLICT(user_id, prophet_id) DO UPDATE SET completed = 1, stars = MAX(stars, excluded.stars)`
  ).run(req.user.id, prophetId, Math.max(1, Math.min(3, stars)));
  const result = earnXp(req.user.id, 20 + stars * 10);
  res.json(result);
});

// --- Names progress ---------------------------------------------------------
/** GET /api/progress/names — learned names. */
router.get('/names', (req, res) => {
  const rows = db.prepare(
    'SELECT name_id, learned FROM name_progress WHERE user_id = ?'
  ).all(req.user.id);
  res.json({ progress: rows });
});

/** POST /api/progress/name  { nameId } */
router.post('/name', requireKid, (req, res) => {
  const { nameId } = req.body || {};
  const name = db.prepare('SELECT id FROM names_of_allah WHERE id = ?').get(nameId);
  if (!name) return res.status(400).json({ error: 'Invalid name.' });
  db.prepare(
    `INSERT INTO name_progress (user_id, name_id, learned) VALUES (?, ?, 1)
     ON CONFLICT(user_id, name_id) DO UPDATE SET learned = 1`
  ).run(req.user.id, nameId);
  const result = earnXp(req.user.id, 5);
  res.json(result);
});

// --- Mistake journal (revision inbox) ---------------------------------------
/** POST /api/progress/mistake  { kind, ref, question, correct, wrong } — log a mistake. */
router.post('/mistake', requireKid, (req, res) => {
  const { kind = 'surah', ref = '', question = '', correct = '', wrong = '' } = req.body || {};
  db.prepare(
    `INSERT INTO mistakes (user_id, kind, ref, question, correct, wrong) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, kind, ref, question, correct, wrong);
  res.json({ ok: true });
});

/** GET /api/progress/mistakes — the kid's review inbox. */
router.get('/mistakes', requireKid, (req, res) => {
  const rows = db.prepare(
    'SELECT * FROM mistakes WHERE user_id = ? ORDER BY made_on DESC'
  ).all(req.user.id);
  res.json({ mistakes: rows });
});

// --- Kid homework -----------------------------------------------------------
/** GET /api/progress/homework — homework assigned to this kid (via class or direct). */
router.get('/homework', requireKid, (req, res) => {
  const direct = db.prepare('SELECT * FROM homework WHERE kid_id = ? ORDER BY id DESC').all(req.user.id);
  const viaClass = db.prepare(
    `SELECT h.* FROM homework h JOIN class_members cm ON cm.class_id = h.class_id
     WHERE h.class_id IS NOT NULL AND cm.kid_id = ? ORDER BY h.id DESC`
  ).all(req.user.id);
  const all = [...viaClass, ...direct].reduce((acc, h) => {
    if (!acc.find((x) => x.id === h.id)) acc.push(h);
    return acc;
  }, []);
  const out = all.map((h) => ({
    ...h,
    done: !!db.prepare('SELECT 1 FROM homework_kids WHERE homework_id = ? AND kid_id = ? AND done = 1').get(h.id, req.user.id),
  }));
  res.json({ homework: out });
});

/** POST /api/progress/homework/:id/done — mark a homework done. */
router.post('/homework/:id/done', requireKid, (req, res) => {
  const hwId = Number(req.params.id);
  const hw = db.prepare('SELECT id FROM homework WHERE id = ?').get(hwId);
  if (!hw) return res.status(404).json({ error: 'Homework not found.' });
  db.prepare(
    `INSERT INTO homework_kids (homework_id, kid_id, done, done_at) VALUES (?, ?, 1, datetime('now'))
     ON CONFLICT(homework_id, kid_id) DO UPDATE SET done = 1, done_at = datetime('now')`
  ).run(hwId, req.user.id);
  // Small reward for completing homework.
  const u = db.prepare('SELECT total_xp FROM users WHERE id = ?').get(req.user.id);
  const total_xp = u.total_xp + 10;
  db.prepare('UPDATE users SET total_xp = ? WHERE id = ?').run(total_xp, req.user.id);
  res.json({ total_xp });
});

// --- Parent/teacher viewing a child's progress ------------------------------
/** GET /api/progress/child/:id — full progress for one kid (owner/parent/admin). */
router.get('/child/:id', (req, res) => {
  const child = canAccessChild(req.user.id, Number(req.params.id));
  if (!child) return res.status(403).json({ error: 'You cannot view this child.' });
  delete child.password_hash; // never send hashes to the client

  const summary = db.prepare(
    `SELECT
      (SELECT COUNT(*) FROM surah_progress WHERE user_id=? AND memorised>=2) AS surahs_done,
      (SELECT COUNT(*) FROM prophets) AS surahs_total,
      (SELECT COUNT(*) FROM prophet_progress WHERE user_id=? AND completed=1) AS prophets_done,
      (SELECT COUNT(*) FROM name_progress WHERE user_id=? AND learned=1) AS names_done`
  ).get(child.id, child.id, child.id);

  const surahs = db.prepare(
    `SELECT s.number, s.name, s.english_name, p.memorised, p.attempts, p.correct, p.next_review
     FROM surah_progress p JOIN surahs s ON s.id = p.surah_id WHERE p.user_id = ? ORDER BY s.number`
  ).all(child.id);

  const prophets = db.prepare(
    `SELECT pr.name_english, pp.completed, pp.stars
     FROM prophet_progress pp JOIN prophets pr ON pr.id = pp.prophet_id WHERE pp.user_id = ?`
  ).all(child.id);

  const names = db.prepare(
    `SELECT n.number, n.transliteration, np.learned
     FROM name_progress np JOIN names_of_allah n ON n.id = np.name_id WHERE np.user_id = ?`
  ).all(child.id);

  res.json({ child, summary, surahs, prophets, names });
});

export default router;
