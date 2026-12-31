import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const API = process.env.ALADHAN_API || 'https://api.aladhan.com/v1';

/* ------------------------------------------------------------------ */
/* Du'ā of the Day                                                      */
/* ------------------------------------------------------------------ */
/** GET /api/lifestyle/dua — today's du'ā (rotates by day). */
router.get('/dua', (req, res) => {
  const all = db.prepare('SELECT * FROM duas ORDER BY id').all();
  if (!all.length) return res.status(404).json({ error: 'No duas yet — run seed.' });
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const dua = all[dayOfYear % all.length];
  const learned = db.prepare('SELECT 1 FROM dua_progress WHERE user_id = ? AND dua_id = ?').get(req.user.id, dua.id);
  res.json({ dua, learned: !!learned });
});

/** POST /api/lifestyle/dua/learn  { duaId } — earn 5 XP for learning today's du'ā. */
router.post('/dua/learn', requireKid, (req, res) => {
  const { duaId } = req.body || {};
  const dua = db.prepare('SELECT id FROM duas WHERE id = ?').get(Number(duaId));
  if (!dua) return res.status(404).json({ error: 'Du\'ā not found.' });
  db.prepare(
    `INSERT INTO dua_progress (user_id, dua_id) VALUES (?, ?) ON CONFLICT(user_id, dua_id) DO NOTHING`
  ).run(req.user.id, dua.id);
  const u = db.prepare('SELECT total_xp, streak FROM users WHERE id = ?').get(req.user.id);
  const total_xp = u.total_xp + 5;
  db.prepare('UPDATE users SET total_xp = ? WHERE id = ?').run(total_xp, req.user.id);
  res.json({ total_xp });
});

/* ------------------------------------------------------------------ */
/* Hijri calendar                                                       */
/* ------------------------------------------------------------------ */
const ISLAMIC_EVENTS = [
  { name: 'Islamic New Year (1 Muharram)', month: 1, day: 1, emoji: '🌙' },
  { name: 'Day of Ashura (10 Muharram)', month: 1, day: 10, emoji: '🤲' },
  { name: '12 Rabi al-Awwal — Birth of Prophet Muhammad ﷺ', month: 3, day: 12, emoji: '🕌' },
  { name: '15 Sha\'ban (Night of Bara\'ah)', month: 8, day: 15, emoji: '🌙' },
  { name: 'Start of Ramadan', month: 9, day: 1, emoji: '🌙' },
  { name: 'Eid ul-Fitr (1 Shawwal)', month: 10, day: 1, emoji: '🎉' },
  { name: 'Day of Arafah (9 Dhul-Hijjah)', month: 12, day: 9, emoji: '🤲' },
  { name: 'Eid ul-Adha (10 Dhul-Hijjah)', month: 12, day: 10, emoji: '🐏' },
];

/** GET /api/lifestyle/hijri — today's Hijri date + upcoming Islamic events. */
router.get('/hijri', async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [g, h] = today.split('-');
    const params = new URLSearchParams({ date: `${h}-${g}-${today.slice(5,7)}` });
    // Aladhan expects DD-MM-YYYY.
    const dd = today.slice(8, 10), mm = today.slice(5, 7), yyyy = today.slice(0, 4);
    const resp = await fetch(`${API}/gToH/${dd}-${mm}-${yyyy}`);
    if (!resp.ok) throw new Error('Hijri API error');
    const body = await resp.json();
    const hijri = body.data.hijri;
    const gregorian = body.data.gregorian;
    const events = upcomingEvents(hijri);
    res.json({
      hijri: { day: hijri.day, month: hijri.month.en, year: hijri.year, monthNumber: Number(hijri.month.number) },
      gregorian,
      upcoming: events,
    });
  } catch (e) {
    next(e);
  }
});

function upcomingEvents(hijri) {
  const nowMonth = Number(hijri.month.number);
  const nowDay = Number(hijri.day);
  // We can't perfectly predict next Gregorian year, so label with approximate month/week.
  const list = [];
  for (const ev of ISLAMIC_EVENTS) {
    if (ev.month > nowMonth || (ev.month === nowMonth && ev.day >= nowDay)) {
      const inDays = daysUntil(nowMonth, nowDay, ev.month, ev.day);
      list.push({ ...ev, inDays, soon: inDays <= 30 });
    }
  }
  if (!list.length) {
    // Wrap around to next year
    const first = ISLAMIC_EVENTS[0];
    const inDays = daysUntil(nowMonth, nowDay, first.month, first.day);
    list.push({ ...first, inDays, soon: inDays <= 30 });
  }
  return list.sort((a, b) => a.inDays - b.inDays).slice(0, 4);
}

function daysUntil(cMonth, cDay, eMonth, eDay) {
  const monthLen = (m) => [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29][m - 1];
  let days = 0;
  if (eMonth === cMonth && eDay >= cDay) return eDay - cDay;
  let m = cMonth;
  let d = cDay;
  while (!(m === eMonth && d === eDay)) {
    days++;
    d++;
    if (d > monthLen(m)) { d = 1; m = m === 12 ? 1 : m + 1; }
    if (days > 400) break; // safety
  }
  return days;
}

export default router;
