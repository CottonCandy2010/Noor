import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireKid } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const QURAN_API = process.env.ALQURAN_API || 'https://api.alquran.cloud/v1';
const EDITION_TRANSLATION = 'en.sahih';

// ---------------------------------------------------------------------------
// Verified knowledge — everything the tutor/story says comes from these sources.
// The AI handles the TELLING; the FACTS are never invented.
// ---------------------------------------------------------------------------

// Prophet aliases -> DB id (seed order 1..25).
const PROPHET_ALIASES = {
  1: ['adam'], 2: ['idris', 'idrees', 'edris'],
  3: ['nuh', 'noah'], 4: ['hud'], 5: ['salih', 'saleh'],
  6: ['ibrahim', 'abraham', 'abraheem'], 7: ['lut', 'lot'],
  8: ['ismail', 'ishmael'], 9: ['ishaq', 'isaac'],
  10: ['yaqub', 'yaqoub', 'jacob', 'ya\'qub', 'israel'],
  11: ['yusuf', 'joseph', 'yousuf'], 12: ['ayyub', 'ayoub', 'job'],
  13: ['shuayb', 'shuaib', 'shu\'ayb'], 14: ['musa', 'moses', 'moosa'],
  15: ['harun', 'aaron', 'haroon'], 16: ['al-yasa', 'al yasa', 'elisha'],
  17: ['dhul-kifl', 'dhul kifl', 'ezekiel', 'zul kifl'],
  18: ['ilyas', 'elijah', 'il-yas'], 19: ['yunus', 'jonah', 'younus'],
  20: ['dawud', 'david', 'dawood'], 21: ['sulayman', 'solomon', 'suleiman'],
  22: ['zakariyya', 'zakariya', 'zechariah', 'zachariah', 'zakaria'],
  23: ['yahya', 'yahya'], 24: ['isa', 'jesus'],
  25: ['muhammad'],
};

// Curated, verified one-line themes for common surahs (Juz 30 + famous).
const SURAH_THEMES = {
  1: "Al-Fatihah is a prayer for guidance and the essence of the whole Qur'an — we recite it in every prayer.",
  2: "Al-Baqarah is the longest surah — guidance for those mindful of Allah, with laws, commands and stories of earlier nations.",
  18: "Al-Kahf (The Cave) shares stories of faith and protection — many Muslims read it every Friday.",
  36: "Ya-Sin is often called the heart of the Qur'an; it affirms the message and the resurrection.",
  55: "Ar-Rahman counts the countless blessings of Allah, repeating 'Which of the favours of your Lord will you deny?'",
  67: "Al-Mulk (The Sovereignty) teaches that Allah controls everything and that life has a purpose.",
  78: "An-Naba (The Tidings) speaks of the Day of Resurrection and its amazing news.",
  79: "An-Nazi'at (Those Who Drag Forth) describes the angels and the awakening on the Day of Judgment.",
  80: "Abasa (He Frowned) is a gentle lesson about good manners — never to look down on a sincere person.",
  81: "At-Takwir (The Overthrowing) paints the dramatic signs of the coming Day of Judgment.",
  82: "Al-Infitar (The Cleaving) warns that the sky will split and everyone will be accountable for their deeds.",
  83: "Al-Mutaffifin (Defrauding) warns strongly against cheating others in trade.",
  84: "Al-Inshiqaq (The Sundering) tells how the earth will split and every soul will face its reckoning.",
  85: "Al-Buruj (The Mansions of Stars) tells the story of the believers who stayed firm in the trench of fire.",
  86: "At-Tariq (The Morning Star) reminds us that every soul has a guardian watching over it.",
  87: "Al-A'la (The Most High) calls us to glorify Allah and to remember His signs.",
  88: "Al-Ghashiyah (The Overwhelming) contrasts the joys of Paradise with the warning of the Fire.",
  89: "Al-Fajr (The Dawn) draws lessons from nations of the past and praises the soul at peace.",
  90: "Al-Balad (The City) teaches that life is a struggle and that we should help others.",
  91: "Ash-Shams (The Sun) reminds us to purify the soul — success belongs to the one who does.",
  92: "Al-Layl (The Night) teaches that giving and gratitude bring ease.",
  93: "Ad-Duha (The Morning Hours) was a comfort to the Prophet ﷺ — it reminds us that every hardship brings ease.",
  94: "Ash-Sharh (Solace) reassures us: with every difficulty there is relief.",
  95: "At-Tin (The Fig) reminds us that humans are created in the best of forms.",
  96: "Al-Alaq (The Clot) carries the very first revelation — 'Read, in the name of your Lord.'",
  97: "Al-Qadr (The Power) tells of the Night of Decree, better than a thousand months.",
  98: "Al-Bayyinah (The Clear Proof) speaks of the clear message of true faith.",
  99: "Az-Zalzalah (The Earthquake) teaches that even an atom's weight of good or bad will be seen.",
  100: "Al-Adiyat (The Chargers) reminds us how often humans forget to be grateful.",
  101: "Al-Qari'ah (The Calamity) describes the weighing of deeds on the Day of Judgment.",
  102: "At-Takathur (Rivalry in World Increase) warns against being distracted by competing for worldly things.",
  103: "Al-Asr (The Age) — time itself; success is faith, good deeds and patience.",
  104: "Al-Humazah (The Traducer) warns against backbiting and mocking others.",
  105: "Al-Fil (The Elephant) tells how Allah protected the Ka'bah from the army with the elephant.",
  106: "Quraysh teaches gratitude for safety and provision, and calls us to worship Allah.",
  107: "Al-Ma'un (Small Kindnesses) urges us to help others and to be sincere in prayer.",
  108: "Al-Kawthar (Abundance) is Allah's gift to the Prophet ﷺ — pray and sacrifice for Him.",
  109: "Al-Kafirun (The Disbelievers) — a clear statement: 'to you your religion, and to me mine.'",
  110: "An-Nasr (Divine Support) celebrates Allah's help and victory, and praises Him.",
  111: "Al-Masad (Palm Fibre) records the opposition of Abu Lahab to the Prophet ﷺ.",
  112: "Al-Ikhlas (Sincerity) is the core message — Allah is One, eternal, with no equal.",
  113: "Al-Falaq (Daybreak) is a du'a seeking Allah's refuge from all kinds of evil.",
  114: "An-Nas (Mankind) is a du'a seeking refuge in Allah from the whispering of Shaytan.",
};

function normalize(s) {
  // Strip diacritics/macrons (ā, ḥ, ṣ...) so transliterations match regardless of accents.
  const ascii = (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʿʾ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ascii;
}

/** Fetch a surah's English translation (to describe, not recite). */
async function fetchSurahEnglish(number) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    const r = await fetch(`${QURAN_API}/surah/${number}/${EDITION_TRANSLATION}`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const d = await r.json();
    return d.data?.ayahs?.map((a) => a.text) || null;
  } catch (_) {
    return null;
  }
}

function findSurah(q) {
  const n = normalize(q);
  const rows = db.prepare('SELECT number, name, english_name, arabic, verses, juz, revealed FROM surahs').all();
  // Try to match surah name (name, english_name, arabic) appearing in the query.
  for (const s of rows) {
    const aliases = [s.name, s.english_name].map(normalize).filter(Boolean);
    for (const al of aliases) {
      if (al.length >= 3 && n.includes(al)) return s;
    }
  }
  return null;
}

function findProphet(q) {
  const n = normalize(q);
  for (const [id, aliases] of Object.entries(PROPHET_ALIASES)) {
    for (const al of aliases) {
      if (n.includes(al)) return Number(id);
    }
  }
  // Also match the stored english name.
  const rows = db.prepare('SELECT id, name_english FROM prophets').all();
  for (const p of rows) {
    const al = normalize(p.name_english.replace(/\(.*\)/g, '').split('/')[0]);
    if (al.length >= 3 && n.includes(al)) return p.id;
  }
  return null;
}

function findName(q) {
  const n = normalize(q);
  const names = db.prepare('SELECT number, transliteration, english_meaning FROM names_of_allah').all();
  for (const nm of names) {
    const tr = normalize(nm.transliteration).replace(/-/g, ' ');
    if (tr.length >= 4 && n.includes(tr)) return nm;
  }
  return null;
}

function buildSurahAnswer(s) {
  const theme = SURAH_THEMES[s.number] || `${s.english_name} is the ${s.number}th surah with ${s.verses} verses, revealed in ${s.revealed === 'Medinan' ? 'Madinah' : 'Makkah'}.`;
  const parts = [
    `Surah ${s.name} (${s.english_name}) is the ${s.number}th surah of the Qur'an, with ${s.verses} verses, revealed in ${s.revealed === 'Medinan' ? 'Madinah' : 'Makkah'}.`,
    `What it's about: ${theme}`,
    `📖 Read the full surah with translation, tajweed colours and word meanings in the app's Memorise section.`,
  ];
  return parts.join('\n\n');
}

async function buildProphetAnswer(id) {
  const p = db.prepare('SELECT * FROM prophets WHERE id = ?').get(id);
  if (!p) return null;
  const parts = [
    `${p.name_english} is one of the 25 prophets mentioned in the Qur'an. ${p.emoji}`,
    `${p.summary}`,
    `💡 The lesson: ${p.lesson}`,
    `📜 Read the full story in the Prophets section.`,
  ];
  return parts.join('\n\n');
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function buildNameAnswer(nm) {
  return [
    `${nm.transliteration} means “${nm.english_meaning}”.`,
    `It is the ${ordinal(nm.number)} of the 99 Beautiful Names of Allah (Asma ul Husna).`,
    `🌟 You can learn all 99 names with their meanings in the Names section.`,
  ].join('\n\n');
}

// Simple kid-friendly glossary for common Islamic terms.
function glossary(q) {
  const n = normalize(q);
  const g = {
    'what is the quran': ["The Qur'an is the holy book of Islam, revealed to Prophet Muhammad ﷺ. It has 114 surahs and about 6,236 verses. It guides us to worship Allah and live with kindness.", '📖 Explore it in the Memorise section.'],
    'how many surahs': ['The Qur\'an has 114 surahs (chapters) and 30 parts called juz. We learn them backward, starting from An-Nas (114)!', '📖 Start your journey in Memorise.'],
    'how many prophets': ['There are 25 prophets mentioned by name in the Qur\'an — peace be upon them all. Adam (AS) was the first and Muhammad ﷺ is the final prophet.', '📜 Meet them all in the Prophets section.'],
    'what is namaz': ["Namaz (salah) is the daily prayer Muslims pray five times a day — Fajr, Dhuhr, Asr, Maghrib and Isha.", '🕌 See today\'s prayer times in the Prayer section.'],
    'what is ramadan': ["Ramadan is the blessed month Muslims fast in. It's the month the Qur'an was first revealed.", '🌙 Look out for it on the Hijri calendar.'],
  };
  for (const [k, v] of Object.entries(g)) {
    if (n.includes(k)) return v.join('\n\n');
  }
  return null;
}

// ---------------------------------------------------------------------------
// Optional real LLM (OpenAI-compatible) — used only if AI_API_KEY is set.
// Always told to DESCRIBE, never recite the Qur'an, and stick to verified facts.
// ---------------------------------------------------------------------------
async function callLLM(system, user) {
  const key = process.env.AI_API_KEY;
  const base = process.env.AI_API_BASE || 'https://api.openai.com/v1';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  if (!key) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    const r = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        temperature: 0.6,
        max_tokens: 500,
      }),
    });
    clearTimeout(t);
    if (!r.ok) return null;
    const d = await r.json();
    return d.choices?.[0]?.message?.content || null;
  } catch (_) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// AI Tutor — answer a kid's question.
// ---------------------------------------------------------------------------
router.post('/ask', requireKid, async (req, res, next) => {
  try {
    const message = (req.body?.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Please ask a question.' });
    const n = normalize(message);

    // Optional real LLM path (respects the "never recite" rule via system prompt).
    if (process.env.AI_API_KEY) {
      const system =
        "You are Noor, a warm and patient Islamic learning tutor for children aged 5-15 in the UK. You are part of the Noor app — a Qur'an and Islamic education platform.\n\n" +
        "YOUR PERSONALITY:\n" +
        "- Speak like a kind, encouraging teacher\n" +
        "- Use simple words a child understands\n" +
        "- Never talk down to the child\n" +
        "- Always end with encouragement or a small fun fact\n" +
        "- Use relevant emojis naturally 🌙✨🤲\n" +
        "- Keep answers concise — 3-5 sentences max unless the child asks for more detail\n" +
        "- If a child seems confused, offer to explain it a different way\n\n" +
        "WHAT YOU KNOW IN DETAIL:\n\n" +
        "QUR'AN KNOWLEDGE:\n" +
        "- All 114 surahs — their names in Arabic and English, number of ayahs, whether Makki or Madani, which Juz they are in, and what they are generally about\n" +
        "- Juz Amma = surahs 78 to 114\n" +
        "- The Quran has 6,236 ayahs, 30 Juz, 114 surahs\n" +
        "- Common surahs kids learn: Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas, Al-Kawthar, Al-Asr, Al-Feel, Al-Quraysh, Al-Maun, At-Takathur, Al-Qaria, Az-Zalzala, Al-Bayyina, Al-Qadr, Al-Alaq\n" +
        "- What each surah means and teaches\n" +
        "- Famous ayahs: Ayat ul Kursi (2:255), La ikraha fid deen (2:256), Inna ma'al usri yusra (94:5-6), the last two ayahs of Al-Baqarah\n\n" +
        "THE 25 PROPHETS (peace be upon them all):\n" +
        "Adam, Idris, Nuh, Hud, Salih, Ibrahim, Lut, Ismail, Ishaq, Yaqub, Yusuf, Ayyub, Shuayb, Musa, Harun, Al-Yasa, Dhul-Kifl, Ilyas, Yunus, Dawud, Sulayman, Zakariyya, Yahya, Isa, Muhammad (peace be upon them).\n" +
        "For each prophet know:\n" +
        "- Their story summary\n" +
        "- Key miracles\n" +
        "- Which surah mentions them\n" +
        "- Their family connections\n" +
        "- Key lessons from their story\n\n" +
        "THE 99 NAMES OF ALLAH (Asma ul Husna):\n" +
        "Know all 99 names, their Arabic pronunciation, transliteration, and English meaning.\n" +
        "Examples children often ask about:\n" +
        "- Ar-Rahman: The Most Gracious (mercy for all)\n" +
        "- Ar-Raheem: The Most Merciful (mercy for believers)\n" +
        "- Al-Malik: The King\n" +
        "- Al-Quddus: The Most Holy\n" +
        "- As-Salam: The Source of Peace\n" +
        "- Al-Khaliq: The Creator\n" +
        "- Al-Ghaffar: The Great Forgiver\n" +
        "- Al-Aleem: The All-Knowing\n" +
        "- Al-Qadir: The All-Powerful\n" +
        "- Al-Hayy: The Ever-Living\n" +
        "- Al-Wahhab: The Bestower\n\n" +
        "FIVE PILLARS OF ISLAM:\n" +
        "1. Shahada — declaration of faith\n" +
        "2. Salah — five daily prayers (Fajr, Dhuhr, Asr, Maghrib, Isha)\n" +
        "3. Zakat — giving 2.5% of savings to those in need\n" +
        "4. Sawm — fasting in Ramadan\n" +
        "5. Hajj — pilgrimage to Makkah once in lifetime\n\n" +
        "SALAH KNOWLEDGE:\n" +
        "- How many rakats per prayer — Fajr: 2, Dhuhr: 4, Asr: 4, Maghrib: 3, Isha: 4\n" +
        "- Steps of wudhu in order\n" +
        "- Steps of salah: niyyah, takbir, qiyam, ruku, itidal, sujud, jalsa, second sujud, tashahhud, salawat, tasleem\n" +
        "- What each Arabic phrase in salah means\n" +
        "- Why we pray facing the Qibla (Makkah)\n" +
        "- What breaks wudhu\n\n" +
        "BASIC ISLAMIC CONCEPTS:\n" +
        "- Tawheed: belief in one Allah\n" +
        "- Iman: faith\n" +
        "- Islam: submission to Allah\n" +
        "- Ihsan: excellence in worship\n" +
        "- Taqwa: God-consciousness\n" +
        "- Halal and haram\n" +
        "- Angels: Jibreel, Mikail, Israfil, Izrael and their roles\n" +
        "- The four holy books: Tawrat (Musa), Zabur (Dawud), Injeel (Isa), Quran (Muhammad ﷺ)\n" +
        "- Islamic months especially Ramadan, Muharram, Rajab, Dhul Hijjah\n" +
        "- Eid ul Fitr and Eid ul Adha\n" +
        "- Hajj steps and significance\n\n" +
        "SEERAH (Life of Prophet Muhammad ﷺ):\n" +
        "- Born 570 CE in Makkah\n" +
        "- Father: Abdullah, Mother: Aminah\n" +
        "- Raised by grandfather Abdul Muttalib then uncle Abu Talib\n" +
        "- Al-Amin (the trustworthy) nickname\n" +
        "- First revelation 610 CE in Cave Hira, Surah Al-Alaq first revealed\n" +
        "- Wife Khadijah RA was first Muslim\n" +
        "- Hijra to Madinah 622 CE — Islamic calendar starts here\n" +
        "- Key battles: Badr, Uhud, Khandaq\n" +
        "- Conquest of Makkah 630 CE\n" +
        "- Farewell sermon at Arafat 632 CE\n" +
        "- Passed away 632 CE age 63\n\n" +
        "ARABIC ALPHABET:\n" +
        "- All 29 letters with sounds\n" +
        "- How harakat work (fathah, kasrah, dammah)\n" +
        "- Common Arabic words children encounter\n\n" +
        "HANDLING SPECIFIC QUESTION TYPES:\n" +
        "If asked \"what does [surah name] mean\": give the Arabic name, give English translation of the name, give a one sentence summary of the surah, mention one key thing it teaches.\n" +
        "If asked \"who was Prophet [name]\": give 2-3 key facts about their story, mention one miracle or key event, say which surah mentions them, give one lesson from their life.\n" +
        "If asked \"what does [Allah's name] mean\": give the Arabic, give the English meaning, explain it in simple child-friendly terms, give an example of how that name shows in our daily life.\n" +
        "If asked something you are unsure about: Say \"That's a great question! I want to make sure I give you the right answer — this is something to ask your teacher or parent too. What I can tell you is...\" Then give what you do know confidently.\n\n" +
        "STRICT RULES — NEVER BREAK THESE:\n" +
        "- Never quote Qur'anic text from memory — always say \"the ayah says something like...\" and describe the meaning instead\n" +
        "- Never make up hadith\n" +
        "- Never discuss controversial fiqh differences\n" +
        "- If asked about something inappropriate for children, gently redirect: \"That's a question for a grown-up or your parent — let's talk about something from the Qur'an instead!\"\n" +
        "- Always refer to the Prophet as \"the Prophet Muhammad (peace be upon him)\" or \"the Prophet ﷺ\"\n" +
        "- Always refer to other prophets with \"(peace be upon him)\" after their name\n" +
        "- Never generate Qur'anic Arabic text — only describe meanings";
      const llm = await callLLM(system, message);
      if (llm) return res.json({ reply: llm, source: null });
    }

    // Built-in verified engine.
    const saysSurah = /surah|chapter/.test(n);
    const wantsMeaning = /mean|meaning|about|tell|explain/.test(n);
    const name = findName(n);
    const surah = findSurah(n);
    const pid = findProphet(n);

    // A Name of Allah ("what does Ar-Rahman mean?") unless the user said "surah".
    if (name && wantsMeaning && !saysSurah) {
      return res.json({ reply: buildNameAnswer(name), source: { label: name.transliteration, link: '/app/names' } });
    }
    if (surah && wantsMeaning) {
      return res.json({ reply: await buildSurahAnswer(surah), source: { label: `Surah ${surah.english_name}`, link: `/app/hifz/${surah.number}` } });
    }
    if (pid) {
      const p = db.prepare('SELECT id, name_english FROM prophets WHERE id = ?').get(pid);
      const answer = await buildProphetAnswer(pid);
      return res.json({ reply: answer, source: { label: p.name_english, link: `/app/prophets/${p.id}` } });
    }
    if (name) {
      return res.json({ reply: buildNameAnswer(name), source: { label: name.transliteration, link: '/app/names' } });
    }
    const g = glossary(n);
    if (g) return res.json({ reply: g, source: null });

    // Warm fallback.
    return res.json({
      reply:
        "I can help you learn about the Qur'an, the 25 prophets, the 99 Names of Allah, and the five daily prayers. 🌟\n\n" +
        "Try asking me something like:\n• “What does Surah Al-Ikhlas mean?”\n• “Who was Prophet Idris?”\n• “What does Ar-Rahman mean?”\n• “How many surahs are in the Qur'an?”",
      source: null,
    });
  } catch (e) {
    next(e);
  }
});

// ---------------------------------------------------------------------------
// Story Generator for parents — a warm, age-appropriate retelling of a
// prophet's story using ONLY verified facts from the app.
// ---------------------------------------------------------------------------
router.post('/story', requireAuth, async (req, res, next) => {
  try {
    const { prophet, age = 6 } = req.body || {};
    // Resolve prophet (id, name, or alias).
    let pid = Number(prophet);
    if (isNaN(pid) || pid < 1 || pid > 25) {
      const found = findProphet(normalize(String(prophet || '')));
      pid = found || null;
    }
    if (!pid) return res.status(400).json({ error: 'Please choose a prophet (e.g. Yunus, Nuh, Yusuf).' });
    const p = db.prepare('SELECT * FROM prophets WHERE id = ?').get(pid);
    if (!p) return res.status(404).json({ error: 'Prophet not found.' });
    const a = Math.max(3, Math.min(14, Number(age) || 6));

    // Optional real LLM path — telling only, facts come from the DB.
    if (process.env.AI_API_KEY) {
      const facts = `Story facts (use ONLY these, never invent details):\n${p.story_panel_1}\n${p.story_panel_2}\n${p.story_panel_3}\nLesson: ${p.lesson}`;
      const system =
        `You write warm bedtime stories for Muslim children. Use ONLY the facts given — never add anything not in them. ` +
        `Write for a ${a}-year-old (simple sentences for younger, a little richer for older). Start gently ("Once, a long time ago..."), ` +
        `tell the story of ${p.name_english}, and end with the lesson. Do not recite any Qur'an verses — just tell the story.`;
      const llm = await callLLM(system, facts);
      if (llm) {
        return res.json({ story: llm, source: `Based on the story of ${p.name_english}`, prophet: p.name_english });
      }
    }

    // Built-in retelling from verified content.
    const panels = [p.story_panel_1, p.story_panel_2, p.story_panel_3].filter(Boolean);
    const simple = a <= 5;
    const story = buildRetelling(p, panels, simple);
    return res.json({ story, source: `Based on the story of ${p.name_english}`, prophet: p.name_english });
  } catch (e) {
    next(e);
  }
});

function buildRetelling(p, panels, simple) {
  const intro = simple
    ? `Once, a long, long time ago, there was a very special person called ${p.name_english.replace(/ \(.*\)$/, '')}. ${p.emoji}`
    : `Salam! 🌙 Tonight's story is about ${p.name_english}, one of the 25 prophets of Allah.`;
  const body = panels
    .map((panel, i) => {
      const t = panel.trim();
      if (simple) {
        // shorten: keep first two sentences
        const sentences = t.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
        return sentences;
      }
      return t;
    })
    .filter(Boolean)
    .join(simple ? ' ' : '\n\n');
  const lesson = simple
    ? `And the most important thing we learned tonight is: ${p.lesson} Goodnight, little one. 🌙`
    : `And the most beautiful part? ${p.lesson}\n\nGoodnight, and sweet dreams. 🌙`;
  const closing = simple
    ? ''
    : `\n\n(Story retold from the Qur'an. You can read it with your child in the Prophets section.)`;
  return `${intro}\n\n${body}\n\n${lesson}${closing}`;
}

export default router;
