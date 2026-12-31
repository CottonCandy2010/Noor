import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.join(__dirname, '..', '..', 'assets', 'nasheed_catalog.json');

let CATALOG = { files: [] };
try {
  CATALOG = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf-8'));
} catch (_) {
  console.error('Nasheed catalog missing:', CATALOG_PATH);
}

const LANG_LABEL = { english: 'English', arabic: 'Arabic', urdu: 'Urdu', bangla: 'Bengali' };

// Known-featured artist info (Noor roster).
const ARTIST_INFO = {
  'Maher Zain': { about: 'Swedish-Lebanese artist, one of the most recognised nasheed voices globally. Known for English and Arabic nasheeds.', flag: '🇸🇪' },
  'Zain Bhikha': { about: 'South African nasheed artist known for uplifting English songs for children and families.', flag: '🇿🇦' },
  'Ahmed Bukhatir': { about: 'Emirati nasheed artist famous for Arabic and English Islamic songs.', flag: '🇦🇪' },
  'Muhammad Al-Muqit': { about: 'Saudi nasheed artist known for powerful, emotional Arabic nasheeds.', flag: '🇸🇦' },
  'Muhammad al Muqit': { about: 'Saudi nasheed artist known for powerful, emotional Arabic nasheeds.', flag: '🇸🇦' },
  'Muhammad al Muq': { about: 'Saudi nasheed artist, powerful Arabic vocalist.', flag: '🇸🇦' },
};

// A short "about" for well-known tracks (keyed by title fragment).
const TRACK_ABOUT = [
  { match: /Tala|Badru/i, text: 'Sung to welcome the Prophet ﷺ when he arrived in Madinah — one of the most famous nasheeds in Islamic history.' },
  { match: /Mawlaya|Mawlaya/i, text: 'A heartfelt supplication to Allah and a love letter to the Prophet ﷺ.' },
  { match: /Ya Nabi Salam Alayka/i, text: 'A song of peace and salawat upon the Prophet Muhammad ﷺ.' },
  { match: /Insha Allah/i, text: 'A reminder of hope and trust in Allah — "God willing".' },
];

function buildTrack(f) {
  const about = TRACK_ABOUT.find((t) => t.match.test(f.title || ''))?.text || '';
  return {
    id: f.id, title: f.title || f.filename?.replace(/\.mp3$/i, '') || '', artist: f.artist || '',
    language: f.language || '', url: f.urls?.cdn || f.urls?.github_pages || '', category: f.category || '',
    durationSec: 0, about,
  };
}

/** GET /api/nasheeds — home payload: featured, playlists, artists, recently added. */
router.get('/', (_req, res) => {
  const all = (CATALOG.files || []).map(buildTrack).filter((t) => t.url);
  const byArtist = (name) => all.filter((t) => t.artist === name);

  // Curated playlists from the roster.
  const featured = byArtist('Maher Zain').slice(0, 12);
  const playlists = [
    { id: 'maher', emoji: '🎤', name: 'Maher Zain', desc: 'Warm, melodic favourites', tracks: byArtist('Maher Zain') },
    { id: 'arabic', emoji: '🌍', name: 'Arabic Nasheeds', desc: 'Classical & modern Arabic', tracks: all.filter((t) => t.language === 'arabic') },
    { id: 'english', emoji: '🇬🇧', name: 'English Nasheeds', desc: 'For UK kids', tracks: all.filter((t) => t.language === 'english') },
    { id: 'urdu', emoji: '🌿', name: 'Urdu Nasheeds', desc: 'For the whole family', tracks: all.filter((t) => t.language === 'urdu') },
    { id: 'bukhatir', emoji: '🎤', name: 'Ahmed Bukhatir', desc: 'Emirati classics', tracks: byArtist('Ahmed Bukhatir') },
    { id: 'muqit', emoji: '🎤', name: 'Al-Muqit', desc: 'Powerful Arabic', tracks: byArtist('Muhammad Al-Muqit').concat(byArtist('Muhammad al Muqit'), byArtist('Muhammad al Muq')) },
    { id: 'zain', emoji: '🎤', name: 'Zain Bhikha', desc: 'Uplifting English', tracks: byArtist('Zain Bhikha') },
  ].map((p) => ({ ...p, count: p.tracks.length }));

  const artists = Object.entries(all.reduce((acc, t) => { acc[t.artist] = (acc[t.artist] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count, ...(ARTIST_INFO[name] || {}) }))
    .sort((a, b) => b.count - a.count);

  res.json({
    featured: { name: 'Featured', emoji: '🌟', tracks: featured },
    playlists: playlists.filter((p) => p.count > 0),
    artists,
    total: all.length,
  });
});

/** GET /api/nasheeds/playlist/:id — a playlist's tracks. */
router.get('/playlist/:id', (req, res) => {
  const all = (CATALOG.files || []).map(buildTrack).filter((t) => t.url);
  const id = req.params.id;
  const byArtist = (n) => all.filter((t) => t.artist === n);
  let tracks = [];
  if (id === 'maher') tracks = byArtist('Maher Zain');
  else if (id === 'arabic') tracks = all.filter((t) => t.language === 'arabic');
  else if (id === 'english') tracks = all.filter((t) => t.language === 'english');
  else if (id === 'urdu') tracks = all.filter((t) => t.language === 'urdu');
  else if (id === 'bukhatir') tracks = byArtist('Ahmed Bukhatir');
  else if (id === 'muqit') tracks = byArtist('Muhammad Al-Muqit').concat(byArtist('Muhammad al Muqit'), byArtist('Muhammad al Muq'));
  else if (id === 'zain') tracks = byArtist('Zain Bhikha');
  res.json({ id, tracks });
});

/** GET /api/nasheeds/artist/:name — an artist's tracks. */
router.get('/artist/:name', (req, res) => {
  const all = (CATALOG.files || []).map(buildTrack).filter((t) => t.url);
  const name = req.params.name;
  const tracks = all.filter((t) => t.artist === name);
  res.json({ name, tracks, ...(ARTIST_INFO[name] || {}) });
});

/** GET /api/nasheeds/search?q= — search across the catalog. */
router.get('/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const all = (CATALOG.files || []).map(buildTrack).filter((t) => t.url);
  if (!q) return res.json({ songs: [], artists: [] });
  const songs = all.filter((t) => (t.title + ' ' + t.artist).toLowerCase().includes(q));
  const artists = Object.entries(all.reduce((acc, t) => { acc[t.artist] = (acc[t.artist] || 0) + 1; return acc; }, {}))
    .filter(([name]) => name.toLowerCase().includes(q))
    .map(([name, count]) => ({ name, count }));
  res.json({ songs, artists });
});

export default router;
