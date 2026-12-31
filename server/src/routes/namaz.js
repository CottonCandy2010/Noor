import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

const API = process.env.ALADHAN_API || 'https://api.aladhan.com/v1';
const DEFAULT_METHOD = Number(process.env.PRAYER_METHOD || 2); // ISNA (UK standard)

// Method id -> human label for the settings UI.
export const PRAYER_METHODS = {
  1: 'University of Karachi',
  2: 'ISNA (Islamic Society of North America)',
  3: 'MWL (Muslim World League)',
  4: 'Umm Al-Qura, Makkah',
  5: 'Egyptian General Authority',
};

/** Build a cache key. Aladhan data changes daily, so include the date. */
function cacheKey({ city, country, latitude, longitude, method, date }) {
  const loc = city && country ? `${city}|${country}` : `${latitude}|${longitude}`;
  return `namaz:${loc}|${method}|${date}`;
}

// Aladhan expects the date as DD-MM-YYYY. Passing YYYY-MM-DD makes it mis-read
// the fields (e.g. 2026-08-03 -> 20/26/08 = year 2003 / 1424 AH).
function aladhanDate() {
  const now = new Date();
  const d = now.getDate();
  const m = now.getMonth() + 1;
  const y = now.getFullYear();
  return `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
}

/**
 * GET /api/namaz/today?city=Glasgow&country=UK&method=2
 *   or /api/namaz/today?lat=55.86&lng=-4.25&method=2
 * Returns today's prayer times, cached for the session/day.
 */
router.get('/today', async (req, res, next) => {
  try {
    const { city, country, lat, lng } = req.query;
    const method = Number(req.query.method) || DEFAULT_METHOD;
    // Use today's real date, formatted the way Aladhan expects (DD-MM-YYYY).
    const date = req.query.date || aladhanDate();

    if (!city && (lat == null || lng == null)) {
      return res.status(400).json({
        error: 'Provide city+country OR lat+lng.',
        methods: PRAYER_METHODS,
      });
    }

    const key = cacheKey({ city, country, latitude: lat, longitude: lng, method, date });

    // Serve from session cache first (namaz_times is "fetched live, cached for session").
    const cached = db.prepare('SELECT payload FROM namaz_cache WHERE key = ?').get(key);
    if (cached) {
      return res.json({ ...JSON.parse(cached.payload), cached: true });
    }

    // Always use the coordinates `timings` endpoint (not timingsByCity, which can
    // return cached/wrong data). If only a city was given, fall back to its coords.
    let effectiveLat = lat, effectiveLng = lng;
    if (effectiveLat == null || effectiveLng == null) {
      effectiveLat = 55.8642; effectiveLng = -4.2518; // Glasgow, Scotland fallback
    }
    const params = new URLSearchParams({ latitude: effectiveLat, longitude: effectiveLng, method, iso8601: 'true' });
    const url = `${API}/timings/${date}?${params}`;

    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Aladhan error ${resp.status}`);
    const body = await resp.json();

    const t = body.data.timings;
    const payload = {
      date: body.data.date.gregorian,
      hijri: body.data.date.hijri,
      method,
      methodLabel: PRAYER_METHODS[method] || 'Custom',
      times: {
        Fajr: t.Fajr,
        Sunrise: t.Sunrise, // Shuruq (reference)
        Dhuhr: t.Dhuhr,
        Asr: t.Asr,
        Maghrib: t.Maghrib,
        Sunset: t.Sunset, // reference
        Isha: t.Isha,
        Midnight: t.Midnight, // reference
      },
      fetchedAt: new Date().toISOString(),
    };

    db.prepare('INSERT OR REPLACE INTO namaz_cache (key, payload, cached_at) VALUES (?, ?, datetime(\'now\'))')
      .run(key, JSON.stringify(payload));

    res.json({ ...payload, cached: false });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/namaz/geocode?lat=..&lng=..
 * Reverse-geocodes coordinates into a city/country via Aladhan, so GPS can
 * auto-fill the user's location.
 */
router.get('/geocode', async (req, res, next) => {
  try {
    const { lat, lng } = req.query;
    if (lat == null || lng == null) return res.status(400).json({ error: 'lat and lng required.' });
    const params = new URLSearchParams({ latitude: lat, longitude: lng });
    const resp = await fetch(`${API}/reverseGeocode?${params}`);
    if (!resp.ok) throw new Error(`Aladhan geocode error ${resp.status}`);
    const body = await resp.json();
    const d = body.data;
    res.json({ city: d.city || '', country: d.country || '', address: d.address || '' });
  } catch (e) {
    next(e);
  }
});

/** GET /api/namaz/methods — list of supported calculation methods. */
router.get('/methods', (_req, res) => res.json({ methods: PRAYER_METHODS }));

export default router;
