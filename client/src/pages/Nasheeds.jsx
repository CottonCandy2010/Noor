import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NASHEED_CATALOG from '../data/nasheedsCatalog.js';

/* ------------------------------------------------------------------
   Lyrics, keyed by the catalogue filename so they always stay attached
   to the right track even if the track list is re-ordered.
   ------------------------------------------------------------------ */
const LYRICS = {
  'Yusuf Islam - Tala Al Badru Alayna.mp3':
    "Tala'al badru 'alayna\nMin thaniyyatil-wada'\nWajaba sh-shukru 'alayna\nMa da'a lillahi da'\n\nAyyuhal mab'uthu fina\nJi'ta bil-amril-muta'\nJi'ta sharraftal-Madinah\nMarhaban ya khayra da'",
  'Maher Zain - Insha Allah - English - Vocals Only Version (No Music).mp3':
    "Every time you feel like pain\nYou feel hurt, you're all alone\nAnd you've lost your way and you're far from home\nAnd you're broken and you can't go on\n\nJust hold on, hold on\nInsha Allah, insha Allah, insha Allah\nYou'll find your way",
  'Maher Zain - Ya Nabi Salam Alayka (International Version) l Vocals Only (No Music).mp3':
    "Ya nabi salam 'alayka\nYa rasul salam 'alayka\nYa habib salam 'alayka\nSalawatullah 'alayka\n\nAshraqal badru 'alayna\nFakhtafat minhu al-budur\nMithla husnik ma ra'ayna\nQattu ya wajhas-surur",
  'Barakallah Nasheed By Maher Zain (No Music) Only Vocals HD 1080P.mp3':
    "Barakallah, barakallah\nBarakallahu lakuma\nWa baraka 'alaykuma\nWa jama'a baynakuma fi khayr\n\nWith joy and dua on this special day\nMay Allah fill your life with barakah",
  'Nadeem Mohammed - SubhanAllah (Official Acapella Video).mp3':
    "Subhanallah, subhanallah\nAlhamdulillah, alhamdulillah\nAllahu Akbar, Allahu Akbar\nLa ilaha illallah\n\nPraise be to the Lord of all\nTo Him we bow and to Him we call",
  'Maher Zain - Allahi Allah Kiya Karo - Vocals Only Version (No Music).mp3':
    "Allahi, Allah, kiya karo\nJab mushkil aaye tab yaad karo\nAllahi, Allah, kiya karo\nSab ka malik, sab ka rab\n\nHar waqt uska dhyaan karo\nApne dil ko saaf karo\nAllahi, Allah, kiya karo",
  'Asma ul Husna by Labbayk  Voice Only Nasheed  Gratitude Album.mp3':
    "Asmaullahil husna\nAr-Rahman, Ar-Raheem\nAl-Malik, Al-Quddus\nAl-Khaliq, Al-Bari'\n\nBeautiful names of our Lord\nIn every one a sign\nLearn them and call upon Him\nAl-Ghafur, Ar-Razzaq",
  'Omar Esa - Kun Anta - Be Yourself (Omar Esa Version).mp3':
    "Kun anta, kun anta\nLa takun li ghayrika\nKun anta, kun anta\nSabqan lil hadaf\n\nBe yourself, don't be someone else\nYou were made unique, unlike anyone else\nKun anta, kun anta",
  'Ramadan Is My Life - Amazing Nasheed.mp3':
    "Ramadan, Ramadan, oh Ramadan\nThe month of mercy and of grace\nWe fast and pray the whole day long\nAnd seek forgiveness in this place\n\nBlessed month, we welcome you\nA gift from our Lord so true",
  'Maher Zain - Mawlaya - Vocals Only Version (No Music).mp3':
    "Mawlaya salli wa sallim da'iman abadan\n'Ala habibika khayril khalqi kullihimi\n\nWa hiya minni sallamun wara' dakhila\nUhidduhu lahu bi arwahil muhajin",
  '09. Mesut Kurtis feat. Sami Yusuf - Burdah (Bonus).mp3':
    "Qasidah Burdah — the classic poem of praise\nA song of love for the beloved Prophet ﷺ\n\nMawlayya salli wa sallim da'iman abadan\n'Ala habibika khayril khalqi kullihimi",
};

const TRACKS = NASHEED_CATALOG.map((t) => ({ ...t, lyrics: LYRICS[t.file] || '' }));

const LANGUAGES = [
  { key: 'all', label: 'All', emoji: '🎵' },
  { key: 'english', label: 'English', emoji: '🇬🇧' },
  { key: 'arabic', label: 'Arabic', emoji: '🌙' },
  { key: 'urdu', label: 'Urdu', emoji: '🌿' },
  { key: 'bangla', label: 'Bengali', emoji: '🌸' },
];

const ARTISTS = (() => {
  const counts = {};
  const emoji = {};
  TRACKS.forEach((t) => {
    counts[t.artist] = (counts[t.artist] || 0) + 1;
    if (!emoji[t.artist]) emoji[t.artist] = t.emoji;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count, emoji: emoji[name] || '🎤' }));
})();

function fmt(sec) {
  if (!sec || !isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/* ------------------------------------------------------------------
   Local audio cache — uses the browser's Cache API, the same storage
   the PWA service worker uses.

   The first time a track plays, the whole file is downloaded once and
   stored in Cache Storage under 'nasheed-audio'. Every play after that
   is served from the cached blob via a blob: URL, so it needs no
   network at all and starts instantly.

   Nothing is bundled with the app: the cache is populated in the
   browser at runtime only. No MP3s live in the source tree or the zip.

   We deliberately fetch the whole file ourselves (rather than letting
   the <audio> element stream it) because the audio element issues HTTP
   Range requests, and a 206 partial response is useless to cache.
   ------------------------------------------------------------------ */
const AUDIO_CACHE = 'nasheed-audio';

async function openAudioCache() {
  // Cache API needs a secure context — https, or localhost during dev.
  if (typeof caches === 'undefined') return null;
  try { return await caches.open(AUDIO_CACHE); } catch (_) { return null; }
}

/** Resolve a playable URL for a track: cache first, then network. */
async function resolveTrackUrl(tr) {
  const cache = await openAudioCache();

  // 1. Cache hit -> play straight from the stored blob, no network.
  if (cache) {
    try {
      const hit = await cache.match(tr.url);
      if (hit) {
        const blob = await hit.blob();
        return { url: URL.createObjectURL(blob), cached: true };
      }
    } catch (_) { /* fall through to the network */ }
  }

  // 2. Cache miss -> download once, store it, then play.
  let lastErr;
  for (const src of [tr.url, tr.urlAlt]) {
    if (!src) continue;
    try {
      const res = await fetch(src, { mode: 'cors' });
      if (!res.ok) { lastErr = new Error('HTTP ' + res.status); continue; }
      if (cache) {
        // Always keyed by the canonical url so later plays match, even
        // when the mirror host served the file.
        try { await cache.put(tr.url, res.clone()); } catch (_) { /* quota etc. */ }
      }
      const blob = await res.blob();
      return { url: URL.createObjectURL(blob), cached: false };
    } catch (err) { lastErr = err; }
  }
  throw lastErr || new Error('unreachable');
}

export default function Nasheeds() {
  const navigate = useNavigate();

  const [view, setView] = useState('home');           // home | search | library
  const [currentIndex, setCurrentIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showLyrics, setShowLyrics] = useState(false);
  const [fromCache, setFromCache] = useState(false);   // true when served from Cache API

  const [activeLang, setActiveLang] = useState('all');
  const [activeArtist, setActiveArtist] = useState(null);
  const [query, setQuery] = useState('');
  const [liked, setLiked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('noor-liked-nasheeds') || '[]'); } catch (_) { return []; }
  });

  // Single, persistent audio element — one for the whole page.
  const audioRef = useRef(null);
  const currentIndexRef = useRef(null);
  const altTriedRef = useRef(false);
  const progressRef = useRef(null);
  const objectUrlRef = useRef(null);   // current blob: URL, revoked when replaced
  const playSeqRef = useRef(0);        // guards against out-of-order async results
  const playStartedAtRef = useRef(0);  // when the current track actually started sounding

  const current = currentIndex != null ? TRACKS[currentIndex] : null;

  useEffect(() => {
    try { localStorage.setItem('noor-liked-nasheeds', JSON.stringify(liked)); } catch (_) {}
  }, [liked]);

  /* ---- wire up the audio element exactly once ---- */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.preload = 'metadata';

    const onTime = () => setElapsed(a.currentTime);
    const onMeta = () => { if (isFinite(a.duration) && a.duration > 0) setDuration(a.duration); };
    const onPlay = () => { setIsPlaying(true); setBuffering(false); setErrorMsg(''); };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setBuffering(true);
    const onPlayingEvt = () => setBuffering(false);
    // A track that "ends" within a couple of seconds of starting means the
    // blob was empty or undecodable. Auto-advancing would then race through
    // the whole playlist track by track, so stop and report instead.
    const onEnded = () => {
      const playedFor = Date.now() - (playStartedAtRef.current || 0);
      if (playedFor < 2000) {
        setIsPlaying(false);
        setBuffering(false);
        setErrorMsg('Could not load this track. Check your connection.');
        return;
      }
      playNext();
    };

    const onError = () => {
      const idx = currentIndexRef.current;
      const tr = idx != null ? TRACKS[idx] : null;
      // First failure: the cached copy may be damaged. Drop it and retry
      // from the network. Never cascade-skip through the playlist.
      if (tr && !altTriedRef.current) {
        altTriedRef.current = true;
        setErrorMsg('');
        if (typeof caches !== 'undefined') {
          caches.open(AUDIO_CACHE)
            .then((c) => c.delete(tr.url))
            .catch(() => {});
        }
        // NOT user-initiated: leaves altTriedRef armed so this can run once.
        playTrack(idx, { userInitiated: false });
        return;
      }
      setBuffering(false);
      setIsPlaying(false);
      setErrorMsg('Could not load this track. Check your connection.');
    };

    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('durationchange', onMeta);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('waiting', onWaiting);
    a.addEventListener('playing', onPlayingEvt);
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onError);

    return () => {
      a.pause();
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('durationchange', onMeta);
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('waiting', onWaiting);
      a.removeEventListener('playing', onPlayingEvt);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Release the current blob: URL when the page unmounts.
  useEffect(() => () => { revokeCurrentObjectUrl(); }, []);

  /* ---- blob URL housekeeping ---- */
  function revokeCurrentObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  /* ---- play / pause -------------------------------------------------
     Runs inside the click handler, so the document keeps its user
     activation and playback is never blocked by autoplay policy.
     Resolves the track through the Cache API first.

     `userInitiated: false` is used ONLY by the automatic retry after a
     playback error. It deliberately leaves the retry guard armed —
     before, the retry re-set the guard, so a persistently failing track
     re-entered playTrack forever (~16 times/second, re-downloading the
     file each time).                                                    */
  async function playTrack(i, opts = {}) {
    const tr = TRACKS[i];
    if (!tr) return;
    const a = audioRef.current;
    if (!a) return;

    const userInitiated = opts.userInitiated !== false;
    const seq = ++playSeqRef.current;   // ignore stale results if we switch tracks

    currentIndexRef.current = i;
    // Only a fresh, user-driven play re-arms the single automatic retry.
    if (userInitiated) altTriedRef.current = false;
    setCurrentIndex(i);
    setElapsed(0);
    setDuration(tr.durationSec || 0);
    setErrorMsg('');
    setBuffering(true);
    setIsPlaying(true);
    setFromCache(false);
    setShowLyrics(false);

    try {
      const { url, cached } = await resolveTrackUrl(tr);

      // A different track was requested while we were fetching.
      if (seq !== playSeqRef.current) { URL.revokeObjectURL(url); return; }

      revokeCurrentObjectUrl();
      objectUrlRef.current = url;
      setFromCache(cached);
      a.src = url;
      a.currentTime = 0;
      await a.play();
      playStartedAtRef.current = Date.now();
    } catch (err) {
      if (seq !== playSeqRef.current) return;
      setBuffering(false);
      setIsPlaying(false);
      setErrorMsg(
        err && err.name === 'NotAllowedError'
          ? 'Tap play again to start the nasheed.'
          : 'Could not load this track. Check your connection.'
      );
    }
  }

  function togglePlay() {
    const a = audioRef.current;
    if (!a || currentIndex == null) return;
    setErrorMsg('');
    // Nothing loaded yet (an earlier attempt failed) — start it properly.
    if (!a.currentSrc) { playTrack(currentIndex); return; }
    if (a.paused) {
      setBuffering(true);
      setIsPlaying(true);
      a.play().catch(() => { setIsPlaying(false); setBuffering(false); });
    } else {
      a.pause();
    }
  }

  function playNext() {
    if (currentIndexRef.current == null) return;
    playTrack((currentIndexRef.current + 1) % TRACKS.length);
  }
  function playPrev() {
    if (currentIndexRef.current == null) return;
    playTrack((currentIndexRef.current - 1 + TRACKS.length) % TRACKS.length);
  }

  // Tap a row: same row toggles play/pause, a new row starts playing.
  function onRowTap(i) {
    if (i === currentIndex) togglePlay();
    else playTrack(i);
  }

  function toggleLike(id) {
    setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  }

  function seekTo(clientX) {
    const bar = progressRef.current;
    const a = audioRef.current;
    if (!bar || !a) return;
    const rect = bar.getBoundingClientRect();
    if (!rect.width) return;
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const fraction = x / rect.width;
    const len = isFinite(a.duration) && a.duration > 0 ? a.duration : duration;
    if (len > 0) {
      a.currentTime = fraction * len;
      setElapsed(fraction * len);
    }
  }

  /* ---- filtering ---- */
  const list = useMemo(() => {
    let res = TRACKS;
    if (activeArtist) res = res.filter((t) => t.artist === activeArtist);
    else if (activeLang !== 'all') res = res.filter((t) => t.language === activeLang);
    if (query.trim()) {
      const s = query.trim().toLowerCase();
      res = res.filter(
        (t) => t.title.toLowerCase().includes(s) || t.artist.toLowerCase().includes(s)
      );
    }
    return res;
  }, [activeLang, activeArtist, query]);

  function selectLanguage(key) { setActiveLang(key); setActiveArtist(null); }
  function filterByArtist(name) {
    setActiveArtist((cur) => (cur === name ? null : name));
    setActiveLang('all');
  }

  const pct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  return (
    <div className="nasheeds" style={{ paddingBottom: current ? 140 : 24, maxWidth: 560, margin: '0 auto' }}>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>🎵 Nasheeds</h2>
        <div className="topbar-spacer" />
      </div>

      <div className="deck-modebar" style={{ padding: '8px 16px' }}>
        {[['home', 'Home'], ['search', 'Search'], ['library', 'Library']].map(([k, l]) => (
          <button
            key={k}
            className={`deck-mode ${view === k ? 'active' : ''}`}
            style={{ fontSize: 12 }}
            onClick={() => setView(k)}
          >{l}</button>
        ))}
      </div>

      {view === 'home' && (
        <>
          <div className="featured-card" onClick={() => playTrack(0)}>
            <div className="featured-emoji">🌙</div>
            <div className="featured-text">
              <div className="featured-label">Featured</div>
              <div className="featured-title">Noor Nasheeds</div>
              <div className="featured-sub">{TRACKS.length} nasheeds, ready to play</div>
            </div>
            <button
              className="featured-play"
              onClick={(e) => { e.stopPropagation(); if (currentIndex === 0) togglePlay(); else playTrack(0); }}
            >▶ Play</button>
          </div>
          <TrackList
            tracks={list.slice(0, 24)}
            currentIndex={currentIndex}
            liked={liked}
            onPlay={onRowTap}
            onLike={toggleLike}
          />
          <ArtistsSection onFilter={filterByArtist} active={activeArtist} />
        </>
      )}

      {view === 'search' && (
        <div style={{ padding: '0 16px' }}>
          <input
            className="nash-search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nasheeds, artists…"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
            {LANGUAGES.map((c) => (
              <div
                key={c.key}
                className={`category-btn ${!activeArtist && activeLang === c.key ? 'active' : ''}`}
                onClick={() => selectLanguage(c.key)}
              >
                <span style={{ fontSize: 22 }}>{c.emoji}</span>
                <span style={{ fontWeight: 700, fontSize: 13 }}>{c.label}</span>
              </div>
            ))}
          </div>
          <div className="results-label">
            {list.length} {list.length === 1 ? 'nasheed' : 'nasheeds'}
          </div>
          <TrackList
            tracks={list}
            currentIndex={currentIndex}
            liked={liked}
            onPlay={onRowTap}
            onLike={toggleLike}
          />
        </div>
      )}

      {view === 'library' && (
        <div style={{ padding: '0 16px' }}>
          <div className="row" style={{ padding: '12px 0' }}>
            <span style={{ fontSize: 22 }}>❤️</span>
            <div className="grow"><strong>Liked Nasheeds</strong></div>
            <span className="badge liked-count">{liked.length} saved</span>
          </div>
          {liked.length === 0 ? (
            <div className="card center" style={{ fontSize: 13 }}>
              Tap the 🤍 on any nasheed to save it here.
            </div>
          ) : (
            <TrackList
              tracks={TRACKS.filter((t) => liked.includes(t.id))}
              currentIndex={currentIndex}
              liked={liked}
              onPlay={onRowTap}
              onLike={toggleLike}
            />
          )}
        </div>
      )}

      {current && (
        <>
          {showLyrics && (
            <div className="lyrics-panel">
              <div className="lyrics-header">
                <span>{current.title}</span>
                <button onClick={() => setShowLyrics(false)}>✕</button>
              </div>
              <div className="lyrics-body">{current.lyrics || 'Lyrics coming soon 🌙'}</div>
            </div>
          )}
          <MiniPlayer
            track={current}
            isPlaying={isPlaying}
            buffering={buffering}
            errorMsg={errorMsg}
            pct={pct}
            elapsed={elapsed}
            dur={duration}
            hasLyrics={!!current.lyrics}
            fromCache={fromCache}
            onToggle={togglePlay}
            onNext={playNext}
            onPrev={playPrev}
            onSeek={seekTo}
            barRef={progressRef}
            onToggleLyrics={() => setShowLyrics((s) => !s)}
            onRetry={() => playTrack(currentIndexRef.current ?? 0)}
          />
        </>
      )}

      {/* The one and only audio element for the whole page. */}
      <audio ref={audioRef} preload="metadata" />
    </div>
  );
}

/* ---------------- track rows ---------------- */
function TrackList({ tracks, currentIndex, liked, onPlay, onLike }) {
  if (!tracks.length) {
    return <div className="card center" style={{ fontSize: 13, margin: '8px 16px' }}>No nasheeds found 🌙</div>;
  }
  return (
    <div className="nash-track-list">
      {tracks.map((t) => {
        const gi = TRACKS.findIndex((n) => n.id === t.id);
        const active = gi === currentIndex;
        return (
          <div
            key={t.id}
            className={`nasheed-row ${active ? 'active' : ''}`}
            onClick={() => onPlay(gi)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPlay(gi); } }}
          >
            <div className="nasheed-emoji">{t.emoji}</div>
            <div className="nasheed-info" style={{ minWidth: 0 }}>
              <div className="nasheed-title">{t.title}</div>
              <div className="nasheed-artist">{t.artist}</div>
            </div>
            <div className="nasheed-duration">{t.durationSec ? fmt(t.durationSec) : '--:--'}</div>
            <button
              className="nasheed-heart"
              aria-label={liked.includes(t.id) ? 'Unlike' : 'Like'}
              onClick={(e) => { e.stopPropagation(); onLike(t.id); }}
            >{liked.includes(t.id) ? '❤️' : '🤍'}</button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- artists ---------------- */
function ArtistsSection({ onFilter, active }) {
  return (
    <section className="artists-section">
      <h3 className="artists-title">Top Artists</h3>
      <div className="artists-row">
        {ARTISTS.map((a) => (
          <div
            key={a.name}
            className={`artist-card ${active === a.name ? 'active' : ''}`}
            onClick={() => onFilter(a.name)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFilter(a.name); } }}
          >
            <div className="artist-emoji">{a.emoji}</div>
            <div className="artist-name">{a.name}</div>
            <div className="artist-genre">{a.count} {a.count === 1 ? 'nasheed' : 'nasheeds'}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- mini player ---------------- */
function MiniPlayer({
  track, isPlaying, buffering, errorMsg, pct, elapsed, dur,
  hasLyrics, fromCache, onToggle, onNext, onPrev, onSeek, barRef, onToggleLyrics, onRetry,
}) {
  const dragging = useRef(false);
  return (
    <>
      {errorMsg && (
        <div className="nash-error" role="alert">
          <span>⚠️ {errorMsg}</span>
          <button onClick={onRetry}>Retry</button>
        </div>
      )}
      <div id="mini-player" className="nash-mini-player">
        <div className="mini-player-left">
          <div className="mini-track-emoji" id="miniEmoji">{track.emoji}</div>
          <div className="mini-track-info" style={{ minWidth: 0 }}>
            <div className="mini-title" id="miniTitle">{track.title}</div>
            <div className="mini-artist" id="miniArtist">
              {buffering ? 'Loading…' : track.artist}
              {fromCache && !buffering && (
                <span className="nash-cached" title="Loaded from this device — no network needed">⚡ cached</span>
              )}
            </div>
          </div>
        </div>
        <div className="mini-player-centre">
          <div
            ref={barRef}
            className="mini-progress-bar"
            onClick={(e) => onSeek(e.clientX)}
            onPointerDown={(e) => { dragging.current = true; onSeek(e.clientX); }}
            onPointerMove={(e) => { if (dragging.current) onSeek(e.clientX); }}
            onPointerUp={() => { dragging.current = false; }}
            onPointerLeave={() => { dragging.current = false; }}
          >
            <div className="mini-progress-fill" id="miniProgress" style={{ width: `${pct}%` }} />
          </div>
          <div className="mini-time" id="miniTime">{fmt(elapsed)} / {fmt(dur)}</div>
        </div>
        <div className="mini-player-right">
          {hasLyrics && (
            <button onClick={onToggleLyrics} title="Show lyrics" aria-label="Show lyrics">📝</button>
          )}
          <button onClick={onPrev} aria-label="Previous">⏮</button>
          <button id="playBtn" onClick={onToggle} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={onNext} aria-label="Next">⏭</button>
        </div>
      </div>
    </>
  );
}

export { TRACKS };
