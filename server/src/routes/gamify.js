import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';
import { logXp } from '../xp.js';

const router = Router();
router.use(requireAuth);

const QURAN_API = process.env.ALQURAN_API || 'https://api.alquran.cloud/v1';
const EDITION_ARABIC = 'quran-uthmani';
const EDITION_TRANSLATION = 'en.sahih';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

/** Fetch a surah's verses (Arabic + English) for quiz building. */
async function fetchSurah(number) {
  const [ar, en] = await Promise.all([
    fetch(`${QURAN_API}/surah/${number}/${EDITION_ARABIC}`).then((r) => r.json()),
    fetch(`${QURAN_API}/surah/${number}/${EDITION_TRANSLATION}`).then((r) => r.json()),
  ]);
  return (ar.data?.ayahs || []).map((a, i) => ({
    numberInSurah: a.numberInSurah,
    arabic: a.text,
    translation: en.data?.ayahs?.[i]?.text || '',
  }));
}

function buildQuiz(verses, count, wrongPool) {
  const pick = shuffle(verses).slice(0, Math.min(count, verses.length));
  return pick.map((v) => {
    const others = shuffle(wrongPool.filter((w) => w !== v.translation && w)).slice(0, 2);
    return {
      ref: v.numberInSurah,
      arabic: v.arabic,
      answer: v.translation,
      options: shuffle([v.translation, ...others]),
    };
  });
}

function allTranslations(verses) {
  return verses.map((v) => v.translation).filter(Boolean);
}

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ------------------------------------------------------------------ */
/* Daily Challenge                                                      */
/* ------------------------------------------------------------------ */
/**
 * POST /api/gamify/challenge  { surahNumber?, count? }
 * Starts today's daily challenge. Deterministic per-day surah if not given.
 * Returns quiz questions + expiry. Reward can only be claimed once per day.
 */
router.post('/challenge', requireKid, async (req, res, next) => {
  try {
    const { surahNumber, count = 5 } = req.body || {};
    // Pick a surah: use a fixed rotation based on day-of-year so it's stable all day.
    let number = surahNumber;
    if (!number) {
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
      const rows = db.prepare('SELECT number FROM surahs').all();
      number = rows[dayOfYear % rows.length].number;
    }
    const verses = await fetchSurah(number);
    if (!verses.length) return res.status(404).json({ error: 'Surah not found.' });
    const quiz = buildQuiz(verses, count, allTranslations(verses));
    res.json({ surahNumber: number, quiz, claimedToday: req.user.last_daily === todayStr() });
  } catch (e) {
    next(e);
  }
});

/**
 * POST /api/gamify/challenge/complete  { surahNumber, correct, total }
 * Claims the daily reward (once per day). Bigger XP.
 */
router.post('/challenge/complete', requireKid, (req, res) => {
  const { correct = 0, total = 1 } = req.body || {};
  if (req.user.last_daily === todayStr()) {
    return res.status(409).json({ error: 'Daily challenge already completed today.' });
  }
  const base = total * 6 + correct * 4; // e.g. 5 questions => 30 + up to 20
  const result = applyXp(req.user.id, base);
  db.prepare("UPDATE users SET last_daily = ? WHERE id = ?").run(todayStr(), req.user.id);
  grantBadge(req.user.id, 'daily', 'Daily Challenge', '⚡');
  res.json({ ...result, bonus: base, earnedBadge: true });
});

/* ------------------------------------------------------------------ */
/* Boss Battle                                                           */
/* ------------------------------------------------------------------ */
/** GET /api/gamify/boss — is a boss available? */
router.get('/boss', requireKid, (req, res) => {
  const done = db.prepare(
    'SELECT COUNT(*) c FROM surah_progress WHERE user_id = ? AND memorised >= 2'
  ).get(req.user.id).c;
  const level = Math.floor(done / 5);
  const hasBadge = level > 0
    ? db.prepare('SELECT 1 FROM badges WHERE user_id = ? AND badge_key = ?').get(req.user.id, `boss-${level}`)
    : null;
  res.json({
    level,
    active: level > 0 && !hasBadge,
    total: level * 5,
    done,
  });
});

/** Helper: build a boss quiz from the 5 surahs in a block. */
async function buildBossQuiz(level) {
  const base = (level - 1) * 5 + 1; // level 1 => surahs 5..1
  const numbers = [];
  for (let n = 0; n < 5; n++) numbers.push(base + n);
  const verses = [];
  for (const num of numbers) {
    const v = await fetchSurah(num);
    verses.push(...v);
  }
  return buildQuiz(verses, 10, allTranslations(verses));
}

/** GET /api/gamify/boss/quiz?level=1 — generate the boss quiz (before answering). */
router.get('/boss/quiz', requireKid, async (req, res, next) => {
  try {
    const level = Number(req.query.level) || 1;
    const quiz = await buildBossQuiz(level);
    res.json({ level, quiz });
  } catch (e) {
    next(e);
  }
});

/** POST /api/gamify/boss/complete  { correct, total, level } — submit boss battle result. */
router.post('/boss/complete', requireKid, async (req, res, next) => {
  try {
    const { correct = 0, total = 1, level = 1 } = req.body || {};
    const passed = correct / total >= 0.7;
    if (passed) {
      grantBadge(req.user.id, `boss-${level}`, `Boss Battle ${level}`, '👾');
      const xp = level * 40;
      const result = applyXp(req.user.id, xp);
      res.json({ passed, level, xp: result.total_xp, gained: xp });
    } else {
      db.prepare('UPDATE users SET hearts = MAX(0, hearts - 2) WHERE id = ?').run(req.user.id);
      res.json({ passed: false, level, heartsDrained: 2 });
    }
  } catch (e) {
    next(e);
  }
});

/* ------------------------------------------------------------------ */
/* Streak Freeze                                                         */
/* ------------------------------------------------------------------ */
/** POST /api/gamify/freeze — buy a freeze for 50 XP. */
router.post('/freeze', requireKid, (req, res) => {
  if (req.user.total_xp < 50) return res.status(400).json({ error: 'Need 50 XP to buy a freeze.' });
  db.prepare('UPDATE users SET total_xp = total_xp - 50, streak_freeze = streak_freeze + 1 WHERE id = ?').run(req.user.id);
  const u = db.prepare('SELECT total_xp, streak_freeze FROM users WHERE id = ?').get(req.user.id);
  res.json(u);
});

/** POST /api/gamify/freeze/use — consume one freeze to protect today's streak. */
router.post('/freeze/use', requireKid, (req, res) => {
  if (req.user.streak_freeze <= 0) return res.status(400).json({ error: 'No freezes available.' });
  db.prepare('UPDATE users SET streak_freeze = streak_freeze - 1, freeze_used = ? WHERE id = ?').run(todayStr(), req.user.id);
  const u = db.prepare('SELECT streak_freeze FROM users WHERE id = ?').get(req.user.id);
  res.json(u);
});

/* ------------------------------------------------------------------ */
/* Badges                                                                */
/* ------------------------------------------------------------------ */
/** GET /api/gamify/badges — the kid's badge collection. */
router.get('/badges', (req, res) => {
  const badges = db.prepare('SELECT badge_key, label, emoji, earned_at FROM badges WHERE user_id = ? ORDER BY id').all(req.user.id);
  res.json({ badges });
});

/* ---------- helpers ---------- */
function applyXp(userId, xp) {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const today = todayStr();
  let streak = u.streak;
  if (u.last_activity !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (u.last_activity === yesterday) {
      streak = u.streak + 1;
    } else if (u.streak_freeze > 0 && u.freeze_used !== today) {
      streak = u.streak;
      db.prepare('UPDATE users SET streak_freeze = streak_freeze - 1, freeze_used = ? WHERE id = ?')
        .run(today, userId);
    } else {
      streak = 1;
    }
  }
  const total_xp = Math.max(0, u.total_xp + xp);
  db.prepare('UPDATE users SET total_xp = ?, streak = ?, last_activity = ? WHERE id = ?')
    .run(total_xp, streak, today, userId);
  logXp(userId, xp);
  return { total_xp, streak, hearts: u.hearts };
}

function grantBadge(userId, key, label, emoji) {
  db.prepare(
    `INSERT OR IGNORE INTO badges (user_id, badge_key, label, emoji) VALUES (?, ?, ?, ?)`
  ).run(userId, key, label, emoji);
}

export default router;
