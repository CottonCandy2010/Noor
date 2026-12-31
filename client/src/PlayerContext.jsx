import { createContext, useContext, useEffect, useRef, useState } from 'react';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [track, setTrack] = useState(null);       // { title, artist, url }
  const [queue, setQueue] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);    // seconds
  const [duration, setDuration] = useState(0);
  const [liked, setLiked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('noor-liked') || '[]'); } catch (_) { return []; }
  });
  const audioRef = useRef(null);

  function toggleLike(url) {
    setLiked((l) => {
      const next = l.includes(url) ? l.filter((x) => x !== url) : [...l, url];
      try { localStorage.setItem('noor-liked', JSON.stringify(next)); } catch (_) {}
      return next;
    });
  }

  function playTrack(t, q = []) {
    setTrack(t);
    if (q.length) setQueue(q);
    setQIndex(Math.max(0, q.findIndex((x) => x.url === t.url)));
  }

  function playQueueAt(q, i) {
    const t = q[i];
    if (!t) return;
    setQueue(q); setQIndex(i); setTrack(t);
  }

  // Create/reuse a single audio element.
  useEffect(() => {
    const a = new Audio();
    a.preload = 'metadata';
    audioRef.current = a;
    const onTime = () => setProgress(a.currentTime);
    const onMeta = () => setDuration(a.duration || 0);
    const onEnd = () => { if (qIndex < queue.length - 1) playQueueAt(queue, qIndex + 1); else setPlaying(false); };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('ended', onEnd);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    return () => { a.pause(); a.removeEventListener('timeupdate', onTime); };
  }, []);

  // Load + play when track changes.
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !track) return;
    a.src = track.url;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [track]);

  function togglePlay() {
    const a = audioRef.current;
    if (!a || !track) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }
  function seek(sec) {
    const a = audioRef.current;
    if (a) a.currentTime = sec;
  }
  function next() { if (queue.length) playQueueAt(queue, (qIndex + 1) % queue.length); }
  function prev() { if (queue.length) playQueueAt(queue, (qIndex - 1 + queue.length) % queue.length); }

  return (
    <PlayerContext.Provider value={{
      track, queue, qIndex, playing, progress, duration, liked,
      playTrack, playQueueAt, togglePlay, seek, next, prev, toggleLike,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
