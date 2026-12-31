import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// 9 thematic groups of 11, with colours.
const GROUPS = [
  { n: 1, name: 'Mercy & Compassion' },
  { n: 2, name: 'Power & Majesty' },
  { n: 3, name: 'Knowledge & Wisdom' },
  { n: 4, name: 'Forgiveness & Gratitude' },
  { n: 5, name: 'Greatness & Glory' },
  { n: 6, name: 'Life & Existence' },
  { n: 7, name: 'Unity & Eternity' },
  { n: 8, name: 'Justice & Truth' },
  { n: 9, name: 'Patience & Guidance' },
];

function todayStr() { return new Date().toISOString().slice(0, 10); }
function addDays(iso, days) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); }

// Group unlock logic (by progress).
function groupUnlocked(user, group) {
  const surahsDone = db.prepare('SELECT COUNT(*) c FROM surah_progress WHERE user_id=? AND (confidence>=3 OR memorised>=2)').get(user.id).c;
  const streak = user.streak || 0;
  const storiesDone = db.prepare('SELECT COUNT(*) c FROM prophet_progress WHERE user_id=? AND completed=1').get(user.id).c;
  switch (group) {
    case 1: return true;
    case 2: return surahsDone >= 10;
    case 3: return streak >= 30;
    case 4: return surahsDone >= 20;
    case 5: return storiesDone >= 25;
    case 6: return surahsDone >= 50;
    case 7: return streak >= 365;
    case 8: return surahsDone >= 80;
    case 9: return surahsDone >= 114;
    default: return false;
  }
}

/** GET /api/names/deck — all names grouped, with group unlock status. */
router.get('/deck', (req, res) => {
  const rows = db.prepare('SELECT number, arabic, transliteration, english_meaning, explanation, group_number FROM names_of_allah ORDER BY number').all();
  const groups = GROUPS.map((g) => {
    const items = rows.filter((r) => r.group_number === g.n);
    return { ...g, items, unlocked: groupUnlocked(req.user, g.n) };
  });
  res.json({ groups });
});

/** GET /api/names/study — names due for review today (SM-2), up to 10. */
router.get('/study', requireKid, (req, res) => {
  const due = db.prepare(
    `SELECT n.number, n.arabic, n.transliteration, n.english_meaning, n.group_number
     FROM name_review_schedule rs JOIN names_of_allah n ON n.id = rs.name_id
     WHERE rs.user_id = ? AND rs.next_review <= ? ORDER BY rs.next_review LIMIT 10`
  ).all(req.user.id, todayStr());
  res.json({ cards: due });
});

/** POST /api/names/study/rate  { nameId, rating } — rating: hard|okay|easy (SM-2). */
router.post('/study/rate', requireKid, (req, res) => {
  const { nameId, rating } = req.body || {};
  const name = db.prepare('SELECT id FROM names_of_allah WHERE number = ?').get(Number(nameId));
  if (!name) return res.status(404).json({ error: 'Name not found.' });
  const row = db.prepare('SELECT * FROM name_review_schedule WHERE user_id=? AND name_id=?').get(req.user.id, name.id);
  const map = { hard: 2, okay: 4, easy: 5 };
  const q = map[rating] ?? 3;
  const baseEase = row?.ease_factor || 2.5;
  const reps = (row?.interval_days || 0) + 1;
  let ease = Math.max(1.3, baseEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  let interval;
  if (q < 3) interval = 1;
  else if (reps === 1) interval = 1;
  else if (reps === 2) interval = 6;
  else interval = Math.round((row?.interval_days || 6) * ease);
  const next = addDays(todayStr(), interval);
  if (row) {
    db.prepare('UPDATE name_review_schedule SET ease_factor=?, interval_days=?, next_review=?, last_seen=? WHERE id=?')
      .run(ease, interval, next, todayStr(), row.id);
  } else {
    db.prepare('INSERT INTO name_review_schedule (user_id, name_id, ease_factor, interval_days, next_review, last_seen) VALUES (?,?,?,?,?,?)')
      .run(req.user.id, name.id, ease, interval, next, todayStr());
  }
  res.json({ next, interval });
});

/** GET /api/names/test  { number } — a test question: meaning -> 4 Arabic options. */
router.get('/test', (req, res) => {
  const number = Number(req.query.number);
  if (number < 1 || number > 99) return res.status(400).json({ error: 'Invalid name number.' });
  const target = db.prepare('SELECT * FROM names_of_allah WHERE number = ?').get(number);
  if (!target) return res.status(404).json({ error: 'Name not found.' });
  // Distractors from the SAME group (deliberately similar).
  const pool = db.prepare('SELECT * FROM names_of_allah WHERE group_number = ? AND number != ?').all(target.group_number, number);
  const distractors = shuffle(pool).slice(0, 3).map((d) => ({ arabic: d.arabic, transliteration: d.transliteration, english: d.english_meaning }));
  while (distractors.length < 3) {
    const extra = db.prepare('SELECT * FROM names_of_allah WHERE number != ? ORDER BY RANDOM() LIMIT 1').get(number);
    if (extra && !distractors.some((d) => d.arabic === extra.arabic)) distractors.push({ arabic: extra.arabic, transliteration: extra.transliteration, english: extra.english_meaning });
  }
  const options = shuffle([
    { arabic: target.arabic, transliteration: target.transliteration, english: target.english_meaning, correct: true },
    ...distractors.map((d) => ({ ...d, correct: false })),
  ]);
  res.json({ question: target.english_meaning, options });
});

function shuffle(a) { const arr = [...a]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

/** GET /api/names/audio  { number } — pronunciation audio URL (Alafasy recites the name). */
router.get('/audio', (req, res) => {
  const number = Number(req.query.number);
  // Alafasy audio by ayah index isn't available for names; use the Sheikh Sudais names recitation CDN if known.
  // Fallback: return a helpful message; actual audio can be wired to a names recitation source.
  res.json({ number, url: null, note: 'Pronunciation audio coming soon.' });
});

export default router;
