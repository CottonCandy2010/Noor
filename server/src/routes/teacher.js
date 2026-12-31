import { Router } from 'express';
import { db } from '../db.js';
import { requireParentOrTeacher } from '../middleware/auth.js';

const router = Router();
router.use(requireParentOrTeacher);

/* ------------------------------------------------------------------ */
/* Class groups                                                         */
/* ------------------------------------------------------------------ */
/** POST /api/teacher/classes  { name } */
router.post('/classes', (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Class name required.' });
  const info = db.prepare('INSERT INTO classes (teacher_id, name) VALUES (?, ?)').run(req.user.id, name);
  res.json({ id: Number(info.lastInsertRowid), name });
});

/** GET /api/teacher/classes */
router.get('/classes', (req, res) => {
  const classes = db.prepare('SELECT * FROM classes WHERE teacher_id = ? ORDER BY id').all(req.user.id);
  const withCount = classes.map((c) => {
    const count = db.prepare('SELECT COUNT(*) c FROM class_members WHERE class_id = ?').get(c.id).c;
    return { ...c, memberCount: count };
  });
  res.json({ classes: withCount });
});

/** POST /api/teacher/classes/:id/members  { username } */
router.post('/classes/:id/members', (req, res) => {
  const classId = Number(req.params.id);
  const cls = db.prepare('SELECT id FROM classes WHERE id = ? AND teacher_id = ?').get(classId, req.user.id);
  if (!cls) return res.status(404).json({ error: 'Class not found.' });
  const kid = db.prepare("SELECT id FROM users WHERE username = ? AND role = 'kid'").get(req.body?.username);
  if (!kid) return res.status(404).json({ error: 'No kid with that username.' });
  db.prepare('INSERT OR IGNORE INTO class_members (class_id, kid_id) VALUES (?, ?)').run(classId, kid.id);
  res.json({ ok: true });
});

/** GET /api/teacher/classes/:id — full class roster + each kid's progress. */
router.get('/classes/:id', (req, res) => {
  const classId = Number(req.params.id);
  const cls = db.prepare('SELECT * FROM classes WHERE id = ? AND teacher_id = ?').get(classId, req.user.id);
  if (!cls) return res.status(404).json({ error: 'Class not found.' });
  const kids = db.prepare(
    `SELECT u.id, u.username, u.age, u.total_xp, u.streak, u.hearts,
       (SELECT COUNT(*) FROM surah_progress p WHERE p.user_id=u.id AND memorised>=2) AS surahs,
       (SELECT COUNT(*) FROM prophet_progress pp WHERE pp.user_id=u.id AND completed=1) AS prophets,
       (SELECT COUNT(*) FROM name_progress np WHERE np.user_id=u.id AND learned=1) AS names
     FROM class_members cm JOIN users u ON u.id = cm.kid_id WHERE cm.class_id = ? ORDER BY u.username`
  ).all(classId);
  res.json({ class: cls, kids });
});

/* ------------------------------------------------------------------ */
/* Homework                                                             */
/* ------------------------------------------------------------------ */
/** POST /api/teacher/homework  { title, detail?, dueDate?, classId?, kidId? } */
router.post('/homework', (req, res) => {
  const { title, detail, dueDate, classId, kidId } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Title required.' });
  const info = db.prepare(
    `INSERT INTO homework (teacher_id, class_id, kid_id, title, detail, due_date) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, classId || null, kidId || null, title, detail || '', dueDate || null);
  res.json({ id: Number(info.lastInsertRowid) });
});

/** GET /api/teacher/homework — all homework created by this teacher, with status. */
router.get('/homework', (req, res) => {
  const rows = db.prepare(
    `SELECT h.*, c.name AS class_name, (SELECT username FROM users WHERE id=h.kid_id) AS kid_name
     FROM homework h LEFT JOIN classes c ON c.id = h.class_id
     WHERE h.teacher_id = ? ORDER BY h.id DESC`
  ).all(req.user.id);
  // For class-wide homework, count completions among members.
  const out = rows.map((h) => {
    if (h.class_id) {
      const done = db.prepare(
        `SELECT COUNT(*) c FROM homework_kids hk JOIN class_members cm ON cm.kid_id = hk.kid_id
         WHERE hk.homework_id = ? AND cm.class_id = ? AND hk.done = 1`
      ).get(h.id, h.class_id).c;
      const total = db.prepare('SELECT COUNT(*) c FROM class_members WHERE class_id = ?').get(h.class_id).c;
      return { ...h, doneCount: done, totalCount: total };
    }
    return { ...h };
  });
  res.json({ homework: out });
});

export default router;
