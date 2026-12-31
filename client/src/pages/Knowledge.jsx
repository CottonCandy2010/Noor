import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KNOWLEDGE_FOLDERS } from '../data/knowledge.js';

const READ_KEY = 'noor-knowledge-read';

export default function Knowledge() {
  const navigate = useNavigate();
  const [view, setView] = useState('home'); // home | folder | card
  const [folder, setFolder] = useState(null);
  const [topic, setTopic] = useState(null);
  const [read, setRead] = useState(() => {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || '[]'); } catch (_) { return []; }
  });

  function persistRead(r) {
    setRead(r);
    try { localStorage.setItem(READ_KEY, JSON.stringify(r)); } catch (_) {}
  }

  // ---------- HOME: folder grid (2 per row) ----------
  if (view === 'home') {
    const totalTopics = KNOWLEDGE_FOLDERS.reduce((a, f) => a + f.topics.length, 0);
    return (
      <div>
        <div className="subhead">
          <button className="back" onClick={() => navigate('/app')}>‹</button>
          <h2>📚 Islamic Knowledge</h2>
          <span className="pill">{read.length}/{totalTopics} read</span>
        </div>
        <p style={{ padding: '0 16px 4px', fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>Life, manners &amp; deeper faith — tap a folder to begin.</p>
        <div style={{ padding: '8px 16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {KNOWLEDGE_FOLDERS.map((f) => {
              const readCount = f.topics.filter((t) => read.includes(f.id + '|' + t.title)).length;
              return (
                <button key={f.id} className="card" style={{ textAlign: 'left', cursor: 'pointer', border: `1.5px solid ${f.colour}66`, background: `${f.colour}33`, fontFamily: "'Nunito', sans-serif" }}
                  onClick={() => { setFolder(f); setView('folder'); }}>
                  <div style={{ fontSize: 36 }}>{f.emoji}</div>
                  <strong style={{ display: 'block', marginTop: 8, fontFamily: "'Baloo 2', cursive" }}>{f.title}</strong>
                  <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{f.description}</div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--emerald-deep)', marginTop: 6 }}>{readCount}/{f.topics.length} read</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---------- FOLDER: topic list ----------
  if (view === 'folder' && folder) {
    const readCount = folder.topics.filter((t) => read.includes(folder.id + '|' + t.title)).length;
    return (
      <div>
        <div className="subhead">
          <button className="back" onClick={() => setView('home')}>‹</button>
          <h2>{folder.emoji} {folder.title}</h2>
          <span className="pill">{readCount}/{folder.topics.length} read</span>
        </div>
        <div className="list">
          {folder.topics.map((t, i) => {
            const isRead = read.includes(folder.id + '|' + t.title);
            return (
              <div key={i} className="row" style={{ cursor: 'pointer', background: isRead ? 'var(--emerald-soft)' : 'var(--card)' }}
                onClick={() => { setTopic(t); setView('card'); }}>
                <div className="grow">
                  <strong>{i + 1}. {t.title}</strong>
                </div>
                {isRead ? <span className="badge-pill badge-done">✓</span> : <span>›</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------- CARD: full content ----------
  if (view === 'card' && folder && topic) {
    const key = folder.id + '|' + topic.title;
    const isRead = read.includes(key);
    return (
      <div>
        <div className="subhead">
          <button className="back" onClick={() => setView('folder')}>✕</button>
          <h2>{topic.title}</h2>
        </div>
        <div className="q-area">
          <div className="card" style={{ textAlign: 'center', padding: 20 }}>
            {topic.arabic && (
              <div className="arabic" style={{ fontSize: 28, margin: '10px 0', lineHeight: 1.9 }}>{topic.arabic}</div>
            )}
            {topic.hadith_source && (
              <span className="badge-pill" style={{ background: 'var(--gold-soft)', color: 'var(--gold-deep)' }}>📚 {topic.hadith_source}</span>
            )}
            <div style={{ textAlign: 'left', marginTop: 14, whiteSpace: 'pre-line', fontFamily: 'Nunito, sans-serif', fontWeight: 600, fontSize: 15, lineHeight: 1.7 }}>
              {topic.content}
            </div>
            <button className={isRead ? 'btn gold block mt' : 'btn block mt'} onClick={() => persistRead(isRead ? read.filter((k) => k !== key) : [...read, key])}>
              {isRead ? '✓ Marked as read' : 'Mark as read'}
            </button>
            <button className="btn secondary block mt" onClick={() => setView('folder')}>Back to {folder.title}</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
