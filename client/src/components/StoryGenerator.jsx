import { useEffect, useState } from 'react';
import { api } from '../api.js';

// The 25 prophets for the dropdown (matching the app's order).
const PROPHET_LIST = [
  'Adam', 'Idris', 'Nuh (Noah)', 'Hud', 'Salih', 'Ibrahim (Abraham)', 'Lut (Lot)',
  'Ismail (Ishmael)', 'Ishaq (Isaac)', 'Ya\'qub (Jacob)', 'Yusuf (Joseph)', 'Ayyub (Job)',
  'Shu\'ayb', 'Musa (Moses)', 'Harun (Aaron)', 'Al-Yasa\' (Elisha)', 'Dhul-Kifl (Ezekiel)',
  'Ilyas (Elijah)', 'Yunus (Jonah)', 'Dawud (David)', 'Sulayman (Solomon)', 'Zakariyya (Zechariah)',
  'Yahya (John)', 'Isa (Jesus)', 'Muhammad ﷺ',
];

export default function StoryGenerator() {
  const [prophet, setProphet] = useState('Yunus');
  const [age, setAge] = useState(6);
  const [story, setStory] = useState(null);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    setLoading(true);
    setError('');
    setStory(null);
    try {
      const d = await api.post('/ai/story', { prophet, age });
      setStory(d.story);
      setSource(d.source);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  async function copy() {
    if (!story) return;
    try {
      await navigator.clipboard.writeText(story);
      alert('Story copied — paste it anywhere! 📋');
    } catch (_) {}
  }

  return (
    <div className="card mt">
      <h2 style={{ marginTop: 0 }}>📖 Bedtime Story Generator</h2>
      <p className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
        Write a warm, age-appropriate retelling of a prophet's story. The AI handles the telling — the facts always come from the verified Qur'an stories.
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
        <div className="field" style={{ flex: 1, minWidth: 180, margin: 0 }}>
          <label>Prophet</label>
          <select value={prophet} onChange={(e) => setProphet(e.target.value)}>
            {PROPHET_LIST.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field" style={{ width: 130, margin: 0 }}>
          <label>Child's age</label>
          <input type="number" min={3} max={14} value={age} onChange={(e) => setAge(Number(e.target.value))} />
        </div>
        <div style={{ alignSelf: 'flex-end' }}>
          <button className="btn" onClick={generate} disabled={loading} style={{ padding: '11px 18px' }}>
            {loading ? 'Writing…' : '✨ Write story'}
          </button>
        </div>
      </div>

      {error && <div className="alert error mt">{error}</div>}

      {story && (
        <div className="story-card" style={{ marginTop: 16 }}>
          <div className="si">🌙</div>
          <h3>Bedtime Story — {prophet}</h3>
          <p style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>{story}</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
            <button className="btn gold" onClick={copy}>📋 Copy story</button>
          </div>
          <p className="muted center" style={{ fontSize: 11, marginTop: 10 }}>{source}</p>
        </div>
      )}
    </div>
  );
}
