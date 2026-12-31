import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { weekStart, weeklyXp } from '../xp.js';

const router = Router();
router.use(requireAuth);

/** GET /api/league — weekly leaderboard for the kid's family group + all kids. */
router.get('/', (req, res) => {
  const uid = req.user.id;

  // Family group: if this is a kid, find kids linked to the same parents.
  const familyIds = new Set([uid]);
  if (req.user.role === 'kid') {
    const parents = db.prepare('SELECT parent_id FROM parent_links WHERE child_id = ?').all(uid).map((r) => r.parent_id);
    for (const p of parents) {
      db.prepare('SELECT child_id FROM parent_links WHERE parent_id = ?').all(p).forEach((r) => familyIds.add(r.child_id));
    }
  }

  const kids = db.prepare(
    `SELECT id, username, avatar, total_xp, streak FROM users WHERE role = 'kid'`
  ).all();

  const enrich = (k) => ({
    id: k.id, username: k.username, avatar: k.avatar,
    totalXp: k.total_xp, streak: k.streak,
    weekXp: weeklyXp(k.id),
    isMe: k.id === uid,
  });

  const all = kids.map(enrich).sort((a, b) => b.weekXp - a.weekXp || b.totalXp - a.totalXp);
  const family = kids.filter((k) => familyIds.has(k.id)).map(enrich).sort((a, b) => b.weekXp - a.weekXp || b.totalXp - a.totalXp);

  // Rank within family.
  family.forEach((k, i) => (k.familyRank = i + 1));

  res.json({ weekStart: weekStart(), family, all, me: uid });
});

export default router;
