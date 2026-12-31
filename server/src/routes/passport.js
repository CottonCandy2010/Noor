import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// The seven Islamic-heritage regions. Surahs + required prophet stories.
const REGIONS = [
  {
    id: 1, name: 'Makkah Al-Mukarramah', emoji: '🕌', tagline: 'The birthplace of revelation',
    surahs: [96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85], props: [],
    stamp: '🕋', stampLabel: 'The Ka\'bah with a golden crescent',
    unlock: "You've arrived in Makkah — where the first words of the Qur'an were revealed in the Cave of Hira. The journey begins here.",
    fun: "Surah Al-'Alaq (96) — \"Read! In the name of your Lord\" — was the very first revelation. 📖",
  },
  {
    id: 2, name: 'Madinah Al-Munawwarah', emoji: '🌴', tagline: 'The city of the Prophet ﷺ',
    surahs: [110, 109, 108, 107, 106, 105, 104, 103, 102, 101], props: [],
    stamp: '🕌', stampLabel: 'The green dome of Al-Masjid An-Nabawi',
    unlock: "You've reached Madinah — the city the Prophet ﷺ migrated to. This is where the Muslim community grew strong.",
    fun: "Surah An-Nasr (110) is believed to be one of the last surahs revealed — a full circle moment. 🌿",
  },
  {
    id: 3, name: 'Jerusalem & Al-Aqsa', emoji: '🏔️', tagline: 'The blessed land',
    surahs: [114, 113, 112, 111], props: [],
    stamp: '🕌', stampLabel: 'The golden Dome of the Rock',
    unlock: "You've unlocked Al-Quds — Jerusalem. These surahs of protection were taught to the Companions to recite every morning and evening.",
    fun: "The Prophet ﷺ led all the Prophets in prayer at Al-Aqsa on the night of Al-Isra wal-Mi'raj. 🌙",
  },
  {
    id: 4, name: 'Egypt & The Nile', emoji: '🌊', tagline: 'Land of Prophets and miracles',
    surahs: [], props: [11, 14], // Yusuf + Musa
    stamp: '🔺', stampLabel: 'A stylised pyramid with a crescent on top',
    unlock: "You've travelled to Egypt — where Prophet Yusuf (AS) became a king and Prophet Musa (AS) parted the sea.",
    fun: "The word \"Egypt\" (Misr) appears five times in the Qur'an. 🐫",
  },
  {
    id: 5, name: 'Ancient Arabia', emoji: '🏛️', tagline: 'The world the Qur\'an transformed',
    surahs: [], props: [4, 5, 13], // Hud, Salih, Shu'ayb
    stamp: '🏛️', stampLabel: 'Ancient stone pillars — the lost city of Iram',
    unlock: "You've entered Ancient Arabia — where mighty civilisations like 'Ad and Thamud once stood. They were warned but didn't listen. These stories are why.",
    fun: "The people of 'Ad were said to be physically enormous — the Qur'an calls them unlike any other nation created. 🏔️",
  },
  {
    id: 6, name: 'Babylon & Mesopotamia', emoji: '☪️', tagline: 'Iraq — cradle of civilisation',
    surahs: [], props: [6, 3], // Ibrahim + Nuh
    stamp: '🛕', stampLabel: 'A ziggurat with an Islamic crescent',
    unlock: "You've reached ancient Mesopotamia — where Prophet Ibrahim (AS) was thrown into a fire that became cool and peaceful by Allah's command.",
    fun: "The word \"Ibrahim\" appears 69 times in the Qur'an — more than any other Prophet except Musa (AS). 🔥",
  },
  {
    id: 7, name: 'The Heavens', emoji: '🌟', tagline: 'Beyond geography — unlocked last',
    surahs: [114, 113, 112, 111, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101, 100, 99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78], props: [],
    // ALL of Juz Amma: 78..114 (37 surahs)
    stamp: '🌙', stampLabel: 'A night sky with a single glowing light — Noor itself',
    unlock: "You've gone beyond the map. Juz Amma complete. The Prophet ﷺ said: 'The one who recites the Qur'an and acts upon it — on the Day of Resurrection his parents will be crowned with a light more brilliant than the sun.' Keep going.",
    fun: 'This stamp is gold-foil animated. ✨',
    golden: true,
  },
];

function isSurahComplete(p) {
  return p && (p.memorised >= 2 || p.confidence >= 3);
}

function tierFrom(p) {
  if (p?.stamp_tier) return p.stamp_tier;
  if (p?.attempts) {
    const rate = p.correct / p.attempts;
    if (rate >= 0.9) return 'gold';
    if (rate >= 0.8) return 'silver';
    if (rate >= 0.6) return 'bronze';
  }
  return null;
}

/** GET /api/passport — the kid's passport booklet state. */
router.get('/', (req, res) => {
  const uid = req.user.id;

  // Build a map of surah progress for this user.
  const surahProg = db.prepare(
    'SELECT surah_id, memorised, confidence, attempts, correct, stamp_tier FROM surah_progress WHERE user_id = ?'
  ).all(uid);
  const surahMap = {};
  surahProg.forEach((p) => (surahMap[p.surah_id] = p));

  // Prophet completion.
  const propDone = {};
  db.prepare('SELECT prophet_id, completed FROM prophet_progress WHERE user_id = ? AND completed = 1')
    .all(uid).forEach((p) => (propDone[p.prophet_id] = true));

  const regions = REGIONS.map((r) => {
    // Stamps for this region's surahs.
    const stamps = r.surahs.map((num) => {
      const p = surahMap[num];
      const done = isSurahComplete(p);
      return { surah: num, done, tier: done ? tierFrom(p) : null };
    });
    const completedSurahs = stamps.filter((s) => s.done).length;

    // Prophets required.
    const propsDone = r.props.every((id) => propDone[id]);
    const propsProgress = r.props.map((id) => ({
      id,
      name: db.prepare('SELECT name_english FROM prophets WHERE id = ?').get(id)?.name_english || '',
      done: !!propDone[id],
    }));

    const unlocked = r.props.length > 0 ? propsDone : completedSurahs === r.surahs.length;
    const complete = unlocked;

    return {
      id: r.id, name: r.name, emoji: r.emoji, tagline: r.tagline,
      stamp: r.stamp, stampLabel: r.stampLabel,
      unlock: r.unlock, fun: r.fun, golden: !!r.golden,
      surahs: r.surahs, totalSurahs: r.surahs.length, completedSurahs,
      props: propsProgress, unlocked, complete, stamps,
    };
  });

  const unlockedCount = regions.filter((r) => r.unlocked).length;
  const totalStamps = regions.reduce((a, r) => a + r.surahs.length, 0);
  const stampsEarned = regions.reduce((a, r) => a + r.stamps.filter((s) => s.done).length, 0);
  const goldCount = regions.reduce((a, r) => a + r.stamps.filter((s) => s.tier === 'gold').length, 0);

  res.json({
    user: { username: req.user.username, age: req.user.age, avatar: req.user.avatar },
    regions,
    progress: { unlockedCount, totalRegions: regions.length, stampsEarned, totalStamps, goldCount },
  });
});

export default router;
