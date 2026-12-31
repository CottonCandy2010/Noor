/**
 * Bundled Juz Amma Qur'an content (surahs 78-114).
 * Real text from alquran.cloud, baked into the app so surahs load with ZERO
 * network dependency — fixing the "surah won't load / crashes on a blocked
 * connection" problem for the backward-method focus (Juz Amma first).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUNDLE_PATH = path.join(__dirname, '..', 'assets', 'juz_amma.json');

let BUNDLE = null;
try {
  BUNDLE = JSON.parse(fs.readFileSync(BUNDLE_PATH, 'utf-8'));
} catch (e) {
  console.error('Juz Amma bundle missing:', BUNDLE_PATH);
}

const surahMap = new Map();
if (BUNDLE) {
  for (const s of BUNDLE.surahs) {
    surahMap.set(s.number, s);
  }
}

export function hasBundledSurah(number) {
  return surahMap.has(number);
}

/** Return a bundled surah in the same shape the live `/content/surah` returns. */
export function getBundledSurah(number) {
  const s = surahMap.get(number);
  if (!s) return null;
  const verses = s.ayahs.map((a) => ({
    numberInSurah: a.n,
    globalNumber: a.g,
    arabic: a.ar,
    translation: a.en || '',
    transliteration: a.tl || '',
  }));
  return {
    meta: {
      number: s.number,
      arabic: s.arabic || '',
      name: s.name,
      english_name: s.english,
      verses: s.verses,
      juz: s.juz,
      revealed: s.revealed,
    },
    verses,
    bundled: true,
  };
}
