import { Router } from 'express';
import { db } from '../db.js';
import { getBundledSurah } from '../bundle.js';

const router = Router();

const QURAN_API = process.env.ALQURAN_API || 'https://api.alquran.cloud/v1';
// Edition identifiers used by alquran.cloud for Arabic, translation and transliteration.
const EDITION_ARABIC = 'quran-uthmani';
const EDITION_TRANSLATION = 'en.sahih';
const EDITION_TRANSLITERATION = 'en.transliteration';
const EDITION_TAJWEED = 'quran-tajweed';

// Quran.com v4 word-by-word API (needs a browser User-Agent to avoid 403).
const QURANCOM_API = 'https://api.quran.com/api/v4';
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
  Accept: 'application/json',
};

// Tajweed rule code -> human name + colour key.
const TAJWEED = {
  h: { name: 'Hamzat al-Wasl', color: 'wasl' },
  l: { name: 'Lam Shamsiyyah', color: 'wasl' },
  s: { name: 'Silent', color: 'wasl' },
  n: { name: 'Madd (normal, 2)', color: 'madd' },
  p: { name: 'Madd (permissible, 2-4-6)', color: 'madd' },
  m: { name: 'Madd (necessary, 6)', color: 'madd' },
  o: { name: 'Madd (obligatory, 4-5)', color: 'madd' },
  q: { name: 'Qalqalah', color: 'qalqalah' },
  f: { name: 'Ikhfa', color: 'ikhfa' },
  c: { name: 'Ikhfa Shafawi', color: 'ikhfa' },
  w: { name: 'Idgham Shafawi', color: 'ghunnah' },
  i: { name: 'Iqlab', color: 'ikhfa' },
  g: { name: 'Ghunnah', color: 'ghunnah' },
  a: { name: 'Idgham with Ghunnah', color: 'ghunnah' },
  u: { name: 'Idgham without Ghunnah', color: 'ghunnah' },
  d: { name: 'Idgham Mutajanisayn', color: 'ghunnah' },
  b: { name: 'Idgham Mutaqaribayn', color: 'ghunnah' },
};

/** Fetch JSON with a timeout so a hanging external API never blocks a request. */
async function fetchJSON(url, { ms = 15000, headers } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers });
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Fetch a raw text/HTML body (for sources like the Quranic Arabic Corpus). */
async function fetchText(url, { ms = 15000, headers } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers });
    if (!r.ok) return null;
    return await r.text();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Parse the alquran.cloud tajweed-edition text into coloured segments. */
function parseTajweed(text) {
  const segs = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    if (text[i] === '[') {
      const m = /^\[([a-z])(?::\d+)?\[/.exec(text.slice(i));
      if (m) {
        const code = m[1];
        i += m[0].length;
        const j = text.indexOf(']', i);
        const content = j !== -1 ? text.slice(i, j) : text.slice(i);
        const meta = TAJWEED[code] || { name: code, color: 'wasl' };
        segs.push({ type: 'rule', color: meta.color, name: meta.name, text: content });
        i = j !== -1 ? j + 1 : n;
        continue;
      }
      segs.push({ type: 'plain', text: text[i] });
      i += 1;
    } else {
      const j = text.indexOf('[', i);
      const end = j === -1 ? n : j;
      segs.push({ type: 'plain', text: text.slice(i, end) });
      i = end;
    }
  }
  return segs;
}

/** GET /api/content/surahs?order=hifz|number&limit= — list surah metadata. */
router.get('/surahs', (req, res) => {
  const order = req.query.order === 'hifz' ? 'DESC' : 'ASC';
  const rows = db
    .prepare(`SELECT id, number, arabic, name, english_name, verses, juz, revealed
              FROM surahs ORDER BY number ${order}`)
    .all();
  res.json({ surahs: rows, total: rows.length });
});

/** GET /api/content/surah/:number — full surah (Arabic + translation + transliteration from alquran.cloud).
 *  Supports ?translations=en.sahih,ur.jalandhry,fr.hamidullah for multi-language toggle. */
router.get('/surah/:number', async (req, res, next) => {
  try {
    const number = Number(req.params.number);
    if (number < 1 || number > 114) return res.status(400).json({ error: 'Invalid surah number.' });

    const meta = db
      .prepare('SELECT * FROM surahs WHERE number = ?')
      .get(number);
    if (!meta) return res.status(404).json({ error: 'Surah not found.' });

    const wantTajweed = req.query.tajweed === '1';
    const extra = (req.query.translations || '').split(',').map((s) => s.trim()).filter(Boolean);

    // Juz Amma (78-114) is bundled into the app — serve the base instantly, offline, no network.
    // If tajweed is requested we still fetch it live (it's not in the bundle) and merge it in.
    const bundled = getBundledSurah(number);
    if (bundled && !wantTajweed) return res.json(bundled);

    const [arabic, translation, transliteration, tajweed] = await Promise.all([
      fetchJSON(`${QURAN_API}/surah/${number}/${EDITION_ARABIC}`),
      fetchJSON(`${QURAN_API}/surah/${number}/${EDITION_TRANSLATION}`),
      fetchJSON(`${QURAN_API}/surah/${number}/${EDITION_TRANSLITERATION}`),
      wantTajweed ? fetchJSON(`${QURAN_API}/surah/${number}/${EDITION_TAJWEED}`) : Promise.resolve(null),
    ]);

    // If the external API failed, fall back to the last successfully-cached copy
    // so the surah still loads (e.g. when alquran.cloud is unreachable).
    if (!arabic?.data?.ayahs) {
      const cachedBase = db.prepare('SELECT payload FROM namaz_cache WHERE key = ?').get(`surah-base:${number}`);
      if (cachedBase) {
        const payload = JSON.parse(cachedBase.payload);
        return res.json(payload);
      }
      return res.status(502).json({ error: 'Could not load the Qur\'an content. Please check your connection and retry.' });
    }

    // Fetch each extra translation edition — non-blocking, tolerant of failures.
    const extraData = {};
    if (extra.length) {
      const results = await Promise.allSettled(
        extra.map((ed) => fetchJSON(`${QURAN_API}/surah/${number}/${ed}`))
      );
      results.forEach((r, i) => {
        if (r.status === 'fulfilled' && r.value?.data?.ayahs) {
          extraData[extra[i]] = r.value.data.ayahs.map((a) => a.text);
        }
      });
    }

    const verses = (arabic.data?.ayahs || []).map((a, i) => {
      const obj = {
        numberInSurah: a.numberInSurah,
        globalNumber: a.number,                            // global ayah number (1..6236), for audio
        arabic: a.text,
        translation: translation.data?.ayahs?.[i]?.text ?? '',
        transliteration: transliteration.data?.ayahs?.[i]?.text ?? '',
      };
      if (wantTajweed && tajweed?.data?.ayahs?.[i]) {
        obj.tajweed = parseTajweed(tajweed.data.ayahs[i].text);
      }
      for (const ed of extra) {
        if (extraData[ed]) obj[ed] = extraData[ed][i];
      }
      return obj;
    });

    const payload = {
      meta: {
        number: meta.number,
        arabic: meta.arabic,
        name: meta.name,
        english_name: meta.english_name,
        verses: meta.verses,
        juz: meta.juz,
        revealed: meta.revealed,
      },
      verses,
    };

    // Cache the base surah content (Arabic + English + transliteration) so it
    // still loads if alquran.cloud is ever unreachable again.
    db.prepare('INSERT OR REPLACE INTO namaz_cache (key, payload, cached_at) VALUES (?, ?, datetime(\'now\'))')
      .run(`surah-base:${number}`, JSON.stringify(payload));

    res.json(payload);
  } catch (e) {
    next(e);
  }
});

/** GET /api/content/surah/:number/words — word-by-word data for a whole surah (Quran.com v4).
 *  Cached in the DB so repeated loads are instant and API quota isn't burned. */
router.get('/surah/:number/words', async (req, res, next) => {
  try {
    const number = Number(req.params.number);
    if (number < 1 || number > 114) return res.status(400).json({ error: 'Invalid surah number.' });
    const meta = db.prepare('SELECT verses FROM surahs WHERE number = ?').get(number);
    if (!meta) return res.status(404).json({ error: 'Surah not found.' });
    const verseCount = meta.verses;

    // Serve from cache if present.
    const cacheKey = `wbw:${number}`;
    const cached = db.prepare('SELECT payload FROM namaz_cache WHERE key = ?').get(cacheKey);
    if (cached) return res.json(JSON.parse(cached.payload));

    // Fetch each verse's words sequentially with a tiny delay (avoid 403 throttling).
    const result = { surah: number, verses: [] };
    for (let vn = 1; vn <= verseCount; vn++) {
      try {
        const key = `${number}:${vn}`;
        const d = await fetchJSON(
          `${QURANCOM_API}/verses/by_key/${key}?words=true&word_fields=text_uthmani,position,translation,transliteration&per_page=1`,
          { ms: 10000, headers: BROWSER_HEADERS }
        );
        if (!d?.verse) { result.verses.push({ verse: vn, words: [], error: 'unavailable' }); continue; }
        const words = (d.verse?.words || [])
          .filter((w) => w.char_type_name === 'word')
          .map((w) => ({
            position: w.position,
            arabic: w.text_uthmani || w.text || '',
            translation: w.translation?.text || '',
            transliteration: w.transliteration || '',
          }));
        result.verses.push({ verse: vn, words });
      } catch (e) {
        result.verses.push({ verse: vn, words: [], error: 'failed' });
      }
      // polite pacing for larger surahs
      if (verseCount > 30) await new Promise((res) => setTimeout(res, 80));
    }

    // Cache for the day.
    db.prepare('INSERT OR REPLACE INTO namaz_cache (key, payload, cached_at) VALUES (?, ?, datetime(\'now\'))')
      .run(cacheKey, JSON.stringify(result));
    res.json(result);
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/content/word/:surah/:ayah/:pos — root + grammar role for one word,
 * sourced from the Quranic Arabic Corpus (corpus.quran.com) and cached in the DB.
 * Used by the Grammar Explainer ("why?") in Word-by-Word mode.
 */
router.get('/word/:surah/:ayah/:pos', async (req, res, next) => {
  try {
    const surah = Number(req.params.surah);
    const ayah = Number(req.params.ayah);
    const pos = Number(req.params.pos);
    if (surah < 1 || surah > 114 || ayah < 1 || pos < 1) return res.status(400).json({ error: 'Invalid word location.' });

    const cacheKey = `wbw-gram:${surah}:${ayah}:${pos}`;
    const cached = db.prepare('SELECT payload FROM namaz_cache WHERE key = ?').get(cacheKey);
    if (cached) return res.json(JSON.parse(cached.payload));

    const html = await fetchText(
      `https://corpus.quran.com/wordmorphology.jsp?location=(${surah}:${ayah}:${pos})`,
      { ms: 15000, headers: { 'User-Agent': 'Mozilla/5.0 (Noor app)' } }
    );
    if (!html || typeof html !== 'string') {
      return res.status(502).json({ error: 'Could not load grammar data for this word.' });
    }

    const text = String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ');

    const gm = /is an?\s+([^.]+?)\./.exec(text);
    const rm = /root is\s+([^.]*?)\./.exec(text);
    const arabicRoot = /\(([^()]*)\)/.exec(rm ? rm[1] : '');

    const payload = {
      grammar: gm ? gm[1].trim().replace(/\s+\(.*?\)\s*$/, '').split(/\(/)[0].trim() : '',
      arabicGrammar: gm ? (/(\([^()]*\))/.exec(gm[1])?.[1] || '') : '',
      root: rm ? rm[1].replace(/\([^()]*\)/g, '').replace(/\s+/g, ' ').trim() : '',
      rootArabic: arabicRoot ? arabicRoot[1].trim() : '',
    };
    db.prepare('INSERT OR REPLACE INTO namaz_cache (key, payload, cached_at) VALUES (?, ?, datetime(\'now\'))')
      .run(cacheKey, JSON.stringify(payload));
    res.json(payload);
  } catch (e) {
    next(e);
  }
});

/** GET /api/content/translations — available translation editions. */router.get('/translations', (_req, res) => {
  res.json({
    translations: [
      { code: 'en.sahih', label: 'English (Saheeh Int.)' },
      { code: 'ur.jalandhry', label: 'Urdu' },
      { code: 'fr.hamidullah', label: 'French' },
      { code: 'ar.muyassar', label: 'Arabic (Easy)' },
    ],
  });
});

/** GET /api/content/prophets — all 25 prophets. */
router.get('/prophets', (_req, res) => {
  const rows = db
    .prepare(`SELECT id, name_arabic, name_english, emoji, quiz_q1, quiz_q2, quiz_q3
              FROM prophets ORDER BY id`)
    .all();
  res.json({ prophets: rows });
});

/** GET /api/content/prophet/:id — full prophet record (story panels + summary + lesson). */
router.get('/prophet/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM prophets WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Prophet not found.' });
  res.json({ prophet: row });
});

/** GET /api/content/names — all 99 names of Allah. */
router.get('/names', (_req, res) => {
  const rows = db
    .prepare(`SELECT id, number, arabic, transliteration, english_meaning
              FROM names_of_allah ORDER BY number`)
    .all();
  res.json({ names: rows, total: rows.length });
});

/** GET /api/content/names/:number — a single name. */
router.get('/names/:number', (req, res) => {
  const row = db
    .prepare('SELECT * FROM names_of_allah WHERE number = ?')
    .get(Number(req.params.number));
  if (!row) return res.status(404).json({ error: 'Name not found.' });
  res.json({ name: row });
});

export default router;
