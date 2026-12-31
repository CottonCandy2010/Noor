import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

/** GET /api/seerah — the timeline, with each event's unlock/read state for the kid. */
router.get('/', (req, res) => {
  const uid = req.user.id;

  // Which prophet stories has this kid completed? (used to unlock events)
  const propsDone = {};
  db.prepare('SELECT prophet_id FROM prophet_progress WHERE user_id = ? AND completed = 1')
    .all(uid).forEach((p) => (propsDone[p.prophet_id] = true));

  // Which events has this kid read?
  const readSet = {};
  db.prepare('SELECT event_id FROM seerah_progress WHERE user_id = ?')
    .all(uid).forEach((r) => (readSet[r.event_id] = true));

  const events = db.prepare('SELECT * FROM seerah_events ORDER BY year_ce, id').all().map((e) => {
    // An event is unlocked if it needs no prophet story, or that story is done.
    const unlocked = !e.unlock_required || !!propsDone[e.unlock_required];
    return {
      id: e.id, year_ce: e.year_ce, year_hijri: e.year_hijri, era: e.era,
      title: e.title, location: e.location, short_desc: e.short_desc,
      full_story: e.full_story, surah_connection: e.surah_connection,
      node_type: e.node_type, emoji: e.emoji,
      unlock_required: e.unlock_required,
      unlocked,
      read: !!readSet[e.id],
    };
  });

  // Group by era for the UI.
  const eras = ['pre-prophethood', 'early-revelation', 'turning-point', 'hijra', 'final'];
  const eraLabels = {
    'pre-prophethood': 'Pre-Prophethood (570–610 CE)',
    'early-revelation': 'Early Revelation (610–615 CE)',
    'turning-point': 'The Turning Point (619–622 CE)',
    'hijra': 'Hijra & Madinah (622–630 CE)',
    'final': 'The Final Years (630–632 CE)',
  };
  const grouped = eras.map((era) => ({
    era, label: eraLabels[era], events: events.filter((e) => e.era === era),
  })).filter((g) => g.events.length);

  const readCount = Object.keys(readSet).length;
  res.json({ grouped, total: events.length, readCount });
});

/** POST /api/seerah/:id/read — mark an event as read (awards 5 XP). */
router.post('/:id/read', requireKid, (req, res) => {
  const event = db.prepare('SELECT id FROM seerah_events WHERE id = ?').get(Number(req.params.id));
  if (!event) return res.status(404).json({ error: 'Event not found.' });
  db.prepare(
    `INSERT INTO seerah_progress (user_id, event_id) VALUES (?, ?) ON CONFLICT(user_id, event_id) DO NOTHING`
  ).run(req.user.id, event.id);
  const u = db.prepare('SELECT total_xp FROM users WHERE id = ?').get(req.user.id);
  const total_xp = u.total_xp + 5;
  db.prepare('UPDATE users SET total_xp = ? WHERE id = ?').run(total_xp, req.user.id);
  res.json({ total_xp });
});

export default router;
