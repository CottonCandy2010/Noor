import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';

// Tarteel-style "Listen & Follow" recitation mode.
// Whole-surah Mishary Al-Afasy audio, with ayah highlighting estimated by
// dividing total duration by ayah count (approximation — not word-perfect).
// Audio: https://cdn.islamic.network/quran/audio/128/ar.alafasy/[SURAH].mp3

export default function ListenFollow({ surahs, onBack }) {
  const [surah, setSurah] = useState(null); // selected surah meta
  const [data, setData] = useState(null);   // { meta, verses }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const audioRef = useRef(null);
  const scrollRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);

  // Load a surah and its ayahs.
  async function loadSurah(num) {
    stopAudio();
    setSurah(surahs.find((s) => s.number === num) || { number: num });
    setLoading(true);
    setError('');
    try {
      const d = await api.get(`/content/surah/${num}`);
      if (!d?.meta || !d.verses?.length) { setError('Could not load this surah.'); setData(null); }
      else setData(d);
    } catch (e) { setError(e.message); setData(null); }
    setLoading(false);
  }

  const verses = data?.verses || [];
  const ayahDuration = useMemo(() => {
    if (duration > 0 && verses.length) return duration / verses.length;
    return 0;
  }, [duration, verses.length]);

  // Current ayah (estimated) — 0-based.
  const currentAyah = ayahDuration ? Math.min(verses.length - 1, Math.floor(currentTime / ayahDuration)) : 0;

  function startAudio() {
    if (!surah) return;
    if (!audioRef.current) {
      const a = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${surah.number}.mp3`);
      a.preload = 'auto';
      a.addEventListener('timeupdate', () => setCurrentTime(a.currentTime || 0));
      a.addEventListener('durationchange', () => setDuration(a.duration || 0));
      a.addEventListener('play', () => setPlaying(true));
      a.addEventListener('pause', () => setPlaying(false));
      a.addEventListener('ended', () => { setPlaying(false); if (repeat) { a.currentTime = currentAyah * ayahDuration; a.play(); } });
      a.addEventListener('error', () => { setPlaying(false); setError('Could not load recitation audio.'); });
      a.playbackRate = speed;
      audioRef.current = a;
    } else {
      audioRef.current.playbackRate = speed;
    }
    audioRef.current.play().catch(() => {});
  }
  function togglePlay() {
    if (!audioRef.current) { startAudio(); return; }
    if (audioRef.current.paused) audioRef.current.play().catch(() => {});
    else audioRef.current.pause();
  }
  function stopAudio() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setPlaying(false); setCurrentTime(0); setDuration(0);
    // Clear the error too, otherwise going back to the surah picker leaves the
    // old failure on screen for the next surah the user picks.
    setError('');
  }
  function changeSpeed(s) {
    setSpeed(s);
    if (audioRef.current) audioRef.current.playbackRate = s;
  }
  // Jump to an ayah's estimated start time.
  function seekToAyah(i) {
    if (!audioRef.current || !ayahDuration) return;
    audioRef.current.currentTime = i * ayahDuration;
    setCurrentTime(i * ayahDuration);
    if (audioRef.current.paused) audioRef.current.play().catch(() => {});
  }

  // Auto-scroll so the current ayah stays centred.
  useEffect(() => {
    if (!playing) return;
    const el = scrollRef.current?.querySelector(`[data-ayah="${currentAyah}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [currentAyah, playing]);

  useEffect(() => () => stopAudio(), []);

  // ---------- SUrah picker ----------
  if (!surah) {
    return (
      <div>
        <p style={{ padding: '8px 16px 4px', fontSize: 12.5, color: 'var(--muted)', fontWeight: 700, lineHeight: 1.5 }}>
          Pick a surah to follow along with Mishary Al-Afasy's recitation. The current ayah highlights in gold as it plays.
        </p>
        <div className="list">
          {surahs.map((s) => (
            <div key={s.number} className="row" style={{ cursor: 'pointer' }} onClick={() => loadSurah(s.number)}>
              <span className="arabic" style={{ fontSize: '1.2rem', width: 48 }}>{s.arabic}</span>
              <div className="grow">
                <strong>{s.number}. {s.english_name}</strong>
                <div className="badge">{s.verses} verses · Juz {s.juz}</div>
              </div>
              <span>🎧›</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------- Follow-along player ----------
  if (loading) return <div className="spinner" />;
  if (error) {
    // An error must never be a dead end. Previously this returned a bare error
    // box, which removed the back button and the controls, so the only way out
    // was to leave the whole page. Now the user can go back or try again.
    return (
      <div style={{ padding: 16 }}>
        <div className="alert error" style={{ margin: 0 }}>{error}</div>
        <div className="listen-controls">
          <button
            className="icon-btn"
            title="Back to surah list"
            onClick={() => { stopAudio(); setSurah(null); onBack && onBack(); }}
          >‹</button>
          <button className="listen-play" title="Try again" onClick={() => loadSurah(surah.number)}>↻</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => { stopAudio(); setSurah(null); onBack && onBack(); }}>‹</button>
        <h2>🎧 Listen &amp; Follow · {surah.english_name || surah.number}</h2>
        <span className="pill">{verses.length} ayahs</span>
      </div>

      {/* Ayah list */}
      <div ref={scrollRef} className="listen-follow-list">
        {verses.map((v, i) => {
          const active = i === currentAyah && playing;
          return (
            <div
              key={v.numberInSurah}
              data-ayah={i}
              className={`listen-ayah ${active ? 'active' : ''}`}
              onClick={() => seekToAyah(i)}
            >
              <span className="listen-ayah-num">{v.numberInSurah}</span>
              <div className="listen-ayah-main">
                <div className="listen-arabic">{v.arabic}</div>
                <div className="listen-tr">{v.transliteration}</div>
                <div className="listen-en">{v.translation}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="listen-controls">
        <button className="icon-btn" title="Repeat this ayah" style={{ ...(repeat ? { background: 'var(--emerald)', color: '#fff' } : {}) }} onClick={() => setRepeat((r) => !r)}>🔁</button>
        <button className="icon-btn" onClick={() => seekToAyah(Math.max(0, currentAyah - 1))}>⏮</button>
        <button className="listen-play" onClick={togglePlay}>{playing ? '⏸' : '▶'}</button>
        <button className="icon-btn" onClick={() => seekToAyah(Math.min(verses.length - 1, currentAyah + 1))}>⏭</button>
        <select className="listen-speed" value={speed} onChange={(e) => changeSpeed(Number(e.target.value))}>
          <option value={0.75}>0.75x</option>
          <option value={1}>1x</option>
          <option value={1.25}>1.25x</option>
        </select>
      </div>
      <div className="listen-ayah-indicator">Ayah {currentAyah + 1} / {verses.length}</div>
    </div>
  );
}
