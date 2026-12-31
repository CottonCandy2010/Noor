import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';
import { logXp } from '../xp.js';

const router = Router();
router.use(requireAuth);

function shuffle(a) { const arr = [...a]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

// A small curated pool of prophet-fact questions (verified from the seeded content).
const PROPHET_QUESTIONS = [
  { q: 'Which prophet was swallowed by a great whale?', a: 'Yunus (AS)', wrong: ['Nuh (AS)', 'Musa (AS)'] },
  { q: 'Who built the Ark to survive the great flood?', a: 'Nuh (AS)', wrong: ['Hud (AS)', 'Salih (AS)'] },
  { q: 'Which prophet was thrown into a fire that became cool?', a: 'Ibrahim (AS)', wrong: ['Yusuf (AS)', 'Ayyub (AS)'] },
  { q: 'Who defeated the giant Goliath?', a: 'Dawud (AS)', wrong: ['Sulayman (AS)', 'Musa (AS)'] },
  { q: 'Who interpreted the king\'s dream and ruled Egypt?', a: 'Yusuf (AS)', wrong: ['Yaqub (AS)', 'Harun (AS)'] },
  { q: 'Which prophet parted the sea?', a: 'Musa (AS)', wrong: ['Isa (AS)', 'Yunus (AS)'] },
  { q: 'Who is known as the patient one who lost everything and was restored?', a: 'Ayyub (AS)', wrong: ['Idris (AS)', 'Lut (AS)'] },
  { q: 'Which prophet is known as the Friend of Allah?', a: 'Ibrahim (AS)', wrong: ['Musa (AS)', 'Nuh (AS)'] },
  { q: 'Who was swallowed into the belly of the fish and prayed to Allah?', a: 'Yunus (AS)', wrong: ['Yahya (AS)', 'Salih (AS)'] },
  { q: 'Which prophet had a kingdom over jinn and animals?', a: 'Sulayman (AS)', wrong: ['Dawud (AS)', 'Harun (AS)'] },
  { q: 'Who was born miraculously without a father?', a: 'Isa (AS)', wrong: ['Yahya (AS)', 'Ishaq (AS)'] },
  { q: 'Which prophet is the final messenger of Allah?', a: 'Muhammad ﷺ', wrong: ['Isa (AS)', 'Musa (AS)'] },
  { q: 'Who is the father of all mankind, created from clay?', a: 'Adam (AS)', wrong: ['Nuh (AS)', 'Ibrahim (AS)'] },
  { q: 'Which prophet was sent to the people of Thamud with a she-camel?', a: 'Salih (AS)', wrong: ['Hud (AS)', 'Shu\'ayb (AS)'] },
  { q: 'Which prophet was swallowed by the whale (the dua in the darkness)?', a: 'Yunus (AS)', wrong: ['Ayyub (AS)', 'Zakariyya (AS)'] },
];

/** GET /api/quest — build a quick quest of 6 mixed questions (surahs, names, prophets). */
router.get('/', requireKid, (req, res) => {
  const surahs = db.prepare('SELECT number, name, english_name, revealed FROM surahs').all();
  const names = db.prepare('SELECT number, transliteration, english_meaning FROM names_of_allah').all();
  const questions = [];

  // 2 surah questions
  const s1 = surahs[Math.floor(Math.random() * surahs.length)];
  const sWrong = shuffle(surahs.filter((s) => s.number !== s1.number)).slice(0, 3).map((s) => s.english_name);
  questions.push({
    type: 'surah-name', prompt: `Which surah means "${s1.english_name}"?`,
    answer: s1.name, options: shuffle([s1.name, ...sWrong.slice(0, 3)]),
  });
  const s2 = surahs[Math.floor(Math.random() * surahs.length)];
  const s2Wrong = shuffle(surahs.filter((s) => s.number !== s2.number)).slice(0, 3).map((s) => s.english_name);
  questions.push({
    type: 'surah-meaning', prompt: `"${s2.name}" — what does this surah name mean?`,
    answer: s2.english_name, options: shuffle([s2.english_name, ...s2Wrong.slice(0, 3)]),
  });

  // 2 name questions
  const n1 = names[Math.floor(Math.random() * names.length)];
  const nWrong = shuffle(names.filter((n) => n.number !== n1.number)).slice(0, 3).map((n) => n.english_meaning);
  questions.push({
    type: 'name-meaning', prompt: `What does "${n1.transliteration}" mean?`,
    answer: n1.english_meaning, options: shuffle([n1.english_meaning, ...nWrong.slice(0, 3)]),
  });
  const n2 = names[Math.floor(Math.random() * names.length)];
  const n2Wrong = shuffle(names.filter((n) => n.number !== n2.number)).slice(0, 3).map((n) => n.transliteration);
  questions.push({
    type: 'name-translit', prompt: `"${n2.english_meaning}" — which Name of Allah is this?`,
    answer: n2.transliteration, options: shuffle([n2.transliteration, ...n2Wrong.slice(0, 3)]),
  });

  // 2 prophet questions
  const pq = shuffle(PROPHET_QUESTIONS).slice(0, 2);
  pq.forEach((p) => questions.push({
    type: 'prophet', prompt: p.q, answer: p.a, options: shuffle([p.a, ...p.wrong]),
  }));

  res.json({ questions: shuffle(questions), total: questions.length, timePerQ: 15 });
});

/** POST /api/quest/complete  { correct, total } — award XP + log for league. */
router.post('/complete', requireKid, (req, res) => {
  const { correct = 0, total = 1 } = req.body || {};
  const xp = 15 + correct * 5;
  const user = db.prepare('SELECT total_xp FROM users WHERE id = ?').get(req.user.id);
  const newTotal = user.total_xp + xp;
  db.prepare('UPDATE users SET total_xp = ? WHERE id = ?').run(newTotal, req.user.id);
  logXp(req.user.id, xp);
  res.json({ xp, total_xp: newTotal, correct, total });
});

export default router;
