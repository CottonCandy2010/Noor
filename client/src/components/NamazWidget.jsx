import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const MAIN = [
  { key: 'Fajr', ar: 'الفجر' },
  { key: 'Dhuhr', ar: 'الظهر' },
  { key: 'Asr', ar: 'العصر' },
  { key: 'Maghrib', ar: 'المغرب' },
  { key: 'Isha', ar: 'العشاء' },
];

function fmtTime(t) {
  if (!t) return '—';
  const d = new Date(t);
  if (!isNaN(d)) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  return t.slice(0, 5);
}
function fmtCountdown(iso, now) {
  const t = new Date(iso);
  if (isNaN(t)) return '';
  const diff = Math.max(0, t - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function NamazWidget({ compact = false }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState(user?.city || '');
  const [country, setCountry] = useState(user?.country || '');
  const [error, setError] = useState('');
  const [geoStatus, setGeoStatus] = useState('idle');
  const [ticked, setTicked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('noor-prayers-today') || '{}'); } catch (_) { return {}; }
  });

  function togglePrayer(key) {
    const day = new Date().toISOString().slice(0, 10);
    const key2 = day + ':' + key;
    const next = { ...ticked, [key2]: !ticked[key2] };
    setTicked(next);
    try { localStorage.setItem('noor-prayers-today', JSON.stringify(next)); } catch (_) {}
  }
  const todayKey = new Date().toISOString().slice(0, 10);

  async function load(c, co, lat, lng) {
    setLoading(true); setError('');
    try {
      // Prefer coordinates; fall back to Glasgow if none are known yet.
      const useLat = lat != null ? lat : 55.8642;
      const useLng = lng != null ? lng : -4.2518;
      const q = `lat=${useLat}&lng=${useLng}`;
      const d = await api.get(`/namaz/today?${q}`);
      setData(d);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function saveLoc(lat, lng, c, co) { try { await api.patch('/user/me', { latitude: lat, longitude: lng, city: c, country: co }); } catch (_) {} }
  async function getPrayerTimesForCoords(lat, lng, cityName) {
    setCity(cityName);
    await saveLoc(lat, lng, cityName, country);
    await load(cityName, country, lat, lng);
    setGeoStatus('granted');
  }
  async function fetchPrayerTimes() {
    if (!navigator.geolocation) {
      // Fallback to Glasgow if no GPS
      await getPrayerTimesForCoords(55.8642, -4.2518, 'Glasgow, Scotland');
      return;
    }
    setGeoStatus('asking');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        // Reverse geocode to get a friendly city name via Nominatim.
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const data = await r.json();
          const cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Your location';
          await getPrayerTimesForCoords(lat, lng, cityName);
        } catch (_) {
          await getPrayerTimesForCoords(lat, lng, 'Your location');
        }
      },
      async () => {
        // GPS denied — use Glasgow fallback.
        setGeoStatus('denied');
        await getPrayerTimesForCoords(55.8642, -4.2518, 'Glasgow, Scotland');
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  }
  async function askGeolocation() { await fetchPrayerTimes(); }
  useEffect(() => {
    // On mount, detect location (or fall back to Glasgow) and load times.
    fetchPrayerTimes();
    const t = setInterval(fetchPrayerTimes, 300000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextPrayer = (() => {
    if (!data?.times) return null;
    const now = new Date();
    for (const p of MAIN) { const t = new Date(data.times[p.key]); if (!isNaN(t) && t > now) return p; }
    return MAIN[0];
  })();
  const doneCount = MAIN.filter((p) => ticked[todayKey + ':' + p.key]).length;

  return (
    <div className="namaz-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 700, color: 'rgba(255,255,255,.9)', fontSize: 13 }}>📍 {city || 'your location'}</span>
        <span className="topbar-spacer" />
        <button className="btn detect" onClick={askGeolocation} disabled={geoStatus === 'asking'}>{geoStatus === 'asking' ? '…' : '📡'}</button>
      </div>

      {error && <div className="alert error" style={{ marginTop: 8, fontSize: 12 }}>{error}</div>}

      {/* Checklist header */}
      <div style={{ marginTop: 12 }}>
        <div className="np-name">Five daily prayers</div>
        <div style={{ fontFamily: "'Nunito',sans-serif", fontWeight: 600, fontSize: 12, color: 'rgba(255,255,255,.75)', marginTop: 2 }}>
          Times are fetched live and adjusted to your location.
        </div>
      </div>

      {loading && <div className="spinner" style={{ margin: '12px auto' }} />}

      {data?.times && (
        <div style={{ marginTop: 12 }}>
          {/* Checklist rows */}
          <div className="np-checklist">
            {MAIN.map((p) => {
              const isNext = nextPrayer?.key === p.key;
              const isDone = !!ticked[todayKey + ':' + p.key];
              return (
                <label key={p.key} className={`np-checkrow ${isNext ? 'next' : ''} ${isDone ? 'done' : ''}`}>
                  <input type="checkbox" checked={isDone} onChange={() => togglePrayer(p.key)} />
                  <span className="np-checkar">{p.ar}</span>
                  <span className="np-checkname">{p.name || p.key}</span>
                  <span className="np-checktime">{fmtTime(data.times[p.key])}</span>
                </label>
              );
            })}
          </div>

          {nextPrayer && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <span style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 700, fontSize: 15, color: 'var(--gold)' }}>
                Next: {nextPrayer.key} · {fmtTime(data.times[nextPrayer.key])}
              </span>
              <span style={{ color: 'rgba(255,255,255,.7)', fontSize: 12, fontWeight: 700 }}>
                in {fmtCountdown(data.times[nextPrayer.key], new Date())}
              </span>
              <span className="topbar-spacer" />
              <span style={{ color: 'rgba(255,255,255,.85)', fontSize: 12, fontWeight: 800 }}>{doneCount}/5 ✓</span>
            </div>
          )}

          {!compact && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {data.hijri && <span style={{ color: 'rgba(255,255,255,.7)', fontSize: 11, fontWeight: 700 }}>{data.hijri.day} {data.hijri.month.en} {data.hijri.year} AH</span>}
              <span className="topbar-spacer" />
              <button className="btn detect" onClick={() => load(city, country)}>↻</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
