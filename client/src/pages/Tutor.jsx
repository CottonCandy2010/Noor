import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const TUTOR_PROMPTS = [
  'What does Surah Al-Ikhlas teach us?',
  'Who was Prophet Yunus and what happened to him?',
  'What does Ar-Rahman mean?',
  'How many surahs are in the Qur\'an?',
  'What are the five pillars of Islam?',
  'What is the story of Prophet Ibrahim?',
  'What does Bismillah mean?',
  'Why do we make wudhu before salah?',
  'What is Ayat ul Kursi?',
  'Who was the first person to accept Islam?',
  'What happened on Laylat ul Qadr?',
  'What does Alhamdulillah mean?',
];

// On page load show 4 random ones.
function getRandomPrompts() {
  const shuffled = [...TUTOR_PROMPTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 4);
}

export default function Tutor() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    setSuggestions(getRandomPrompts());
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  async function send(text) {
    const q = (text || input).trim();
    if (!q || typing) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setTyping(true);
    try {
      const d = await api.post('/ai/ask', { message: q });
      setMessages((m) => [...m, { role: 'ai', text: d.reply, source: d.source }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, I could not answer right now. Please try again. 🙏', source: null }]);
    }
    setTyping(false);
  }

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={() => navigate('/app')}>‹</button>
        <h2>💬 AI Tutor</h2>
        <span className="pill" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald-deep)' }}>Noor</span>
      </div>

      <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: '55vh' }}>
        {messages.length === 0 && (
          <div className="card center" style={{ padding: 20 }}>
            <div style={{ fontSize: 44 }}>🌙</div>
            <p style={{ fontWeight: 800, margin: '6px 0 2px' }}>Salam! I'm Noor, your learning buddy.</p>
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              Ask me about the Qur'an, the prophets, or the Names of Allah — like a patient teacher, day or night.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
              {suggestions.map((s) => (
                <button key={s} className="btn secondary" style={{ fontSize: 13, padding: '9px 12px' }} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div
              className={m.role === 'user' ? 'chat-user' : 'chat-ai'}
              style={{
                maxWidth: '85%', padding: '11px 14px', borderRadius: 16, fontSize: 14, lineHeight: 1.5,
                background: m.role === 'user' ? 'var(--emerald)' : 'var(--card)',
                color: m.role === 'user' ? '#fff' : 'var(--ink)',
                border: m.role === 'user' ? 'none' : '1.5px solid var(--sand-line)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {m.text}
              {m.source && (
                <button className="btn secondary" style={{ marginTop: 10, fontSize: 12, padding: '6px 10px', display: 'block' }} onClick={() => navigate(m.source.link)}>
                  📖 Open: {m.source.label}
                </button>
              )}
            </div>
          </div>
        ))}

        {typing && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div className="card" style={{ padding: '11px 14px' }}><span className="muted">Noor is thinking…</span></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="lesson-foot">
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Ask me anything…"
            style={{ flex: 1, padding: '12px 14px', borderRadius: 12, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)', fontWeight: 600 }}
          />
          <button className="btn" onClick={() => send()} disabled={typing}>Send</button>
        </div>
      </div>
    </div>
  );
}
