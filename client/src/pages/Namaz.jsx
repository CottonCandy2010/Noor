import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import NamazWidget from '../components/NamazWidget.jsx';
import Qibla from '../components/Qibla.jsx';
import { FollowAlong } from './NamazWorld.jsx';
import { WUDHU_STEPS, SALAH_STEPS } from '../data/worship.js';
import { PHRASES, PHRASES_FULL, RAKAT_DATA, AFTER_SALAH } from '../data/namaz.js';

export default function Namaz() {
  const { user } = useAuth();
  const [tab, setTab] = useState('home'); // home | wudhu | salah | after | rakat | qibla

  if (user && user.role !== 'kid') return <Navigate to="/parent" replace />;

  return (
    <div>
      <h1>Prayer 🕌</h1>
      <p className="muted" style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.5 }}>
        Five daily prayers, adjusted to your location. Times are fetched live and cached for the day.
        Tick each prayer once you've prayed it.
      </p>

      {/* HOME: module cards + prayer times */}
      {tab === 'home' && (
        <>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
            <div className="world w-mem" style={{ minHeight: 100, padding: 14, cursor: 'pointer' }} onClick={() => setTab('wudhu')}>
              <div className="wic">🚿</div><h3>Wudhu</h3><p>8 steps · follow along</p>
            </div>
            <div className="world w-sal" style={{ minHeight: 100, padding: 14, cursor: 'pointer' }} onClick={() => setTab('salah')}>
              <div className="wic">🕌</div><h3>Salah</h3><p>One rak'ah · follow along</p>
            </div>
            <div className="world w-orange" style={{ minHeight: 100, padding: 14, cursor: 'pointer' }} onClick={() => setTab('after')}>
              <div className="wic">🤲</div><h3>After Salah</h3><p>Adhkar and duas</p>
            </div>
            <div className="world w-yellow" style={{ minHeight: 100, padding: 14, cursor: 'pointer' }} onClick={() => setTab('rakat')}>
              <div className="wic">📊</div><h3>Rakat Chart</h3><p>How many in each prayer</p>
            </div>
            <div className="world w-indigo" style={{ minHeight: 100, padding: 14, cursor: 'pointer' }} onClick={() => setTab('qibla')}>
              <div className="wic">🧭</div><h3>Qibla</h3><p>Find Makkah</p>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <NamazWidget />
          </div>
        </>
      )}

      {/* QIBLA tab */}
      {tab === 'qibla' && (
        <div style={{ marginTop: 10 }}>
          <Qibla onBack={() => setTab('home')} />
        </div>
      )}

      {/* WUDHU tab — existing follow-along unchanged */}
      {tab === 'wudhu' && (
        <div style={{ marginTop: 10 }}>
          <FollowAlong title="Wudhu" steps={WUDHU_STEPS} closing={true} onBack={() => setTab('home')} />
        </div>
      )}

      {/* SALAH tab — existing follow-along + What Am I Saying */}
      {tab === 'salah' && (
        <div style={{ marginTop: 10 }}>
          <FollowAlong title="Salah — One Rak'ah" steps={SALAH_STEPS} closing={false} onBack={() => setTab('home')} />
          <WhatAmISaying />
        </div>
      )}

      {/* AFTER SALAH tab */}
      {tab === 'after' && <AfterSalah onBack={() => setTab('home')} />}

      {/* RAKAT CHART tab */}
      {tab === 'rakat' && <RakatChart onBack={() => setTab('home')} />}
    </div>
  );
}

// ---- SECTION 1: Rakat Guide ----
function RakatChart({ onBack }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div className="subhead">
        <button className="back" onClick={onBack}>‹</button>
        <h2>📊 Rakat Chart</h2>
      </div>
      <div className="q-prompt" style={{ fontSize: 15 }}>How many rakats in each prayer?</div>

      <div className="rakat-table" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th>Prayer</th>
              <th>سُنَّة Before</th>
              <th>فَرْض Fard</th>
              <th>سُنَّة After</th>
              <th>نَفْل Nafl</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {RAKAT_DATA.map((r) => (
              <tr key={r.prayer}>
                <td>
                  <div style={{ fontWeight: 800 }}>{r.prayer} <span className="arabic" style={{ fontSize: 12 }}>{r.arabic}</span></div>
                  <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{r.time}</div>
                </td>
                <td style={{ textAlign: 'center' }}><span className="rakat-dot sunnah">{r.sunnah_before || ''}</span></td>
                <td style={{ textAlign: 'center' }}><span className="rakat-dot fard">{r.fard || ''}</span></td>
                <td style={{ textAlign: 'center' }}><span className="rakat-dot sunnah">{r.sunnah_after || ''}</span></td>
                <td style={{ textAlign: 'center' }}><span className="rakat-dot nafl">{r.nafl || ''}</span></td>
                <td style={{ textAlign: 'center', fontWeight: 800 }}>{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rakat-legend" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', margin: '12px 0', fontSize: 12, fontWeight: 700 }}>
        <span><i className="rakat-key" style={{ background: '#0F8F6B' }} /> Fard — obligatory, must not miss</span>
        <span><i className="rakat-key" style={{ background: '#F0B429' }} /> Sunnah — highly recommended</span>
        <span><i className="rakat-key" style={{ background: '#EDE5D0' }} /> Nafl — optional, extra reward</span>
      </div>

      <div className="rakat-callout" style={{ background: '#FBF0D9', borderLeft: '4px solid #D4922A', padding: '14px 16px', borderRadius: '0 12px 12px 0', margin: '12px 0' }}>
        <p style={{ margin: 0, fontWeight: 700, lineHeight: 1.6 }}>
          🌙 <b>Witr Prayer</b><br />
          After Isha, pray 3 rakats of Witr — this is Wajib (necessary) according to the Hanafi school.<br />
          The Prophet ﷺ never left Witr prayer whether at home or travelling.
        </p>
      </div>
    </div>
  );
}

// ---- SECTION 2: After Salah follow-along ----
function AfterSalah({ onBack }) {
  const [idx, setIdx] = useState(0);
  const [counts, setCounts] = useState(() => AFTER_SALAH.map((s) => 0));
  const [showWhy, setShowWhy] = useState(false);
  const [finished, setFinished] = useState(false);
  const step = AFTER_SALAH[idx];
  const isLast = idx === AFTER_SALAH.length - 1;

  function tick() { setCounts((c) => c.map((v, i) => (i === idx ? Math.min(Number(step.count) || 1, v + 1) : v))); }
  const countDone = counts[idx] >= (Number(step.count) || 1);

  if (finished) {
    return (
      <div className="card done-screen" style={{ margin: 20 }}>
        <div className="burst">🌙</div>
        <h2>After-salah adhkar complete!</h2>
        <p className="muted">Say these after every prayer — Fajr, Dhuhr, Asr, Maghrib and Isha.</p>
        <button className="btn" onClick={() => { setFinished(false); setIdx(0); setCounts(AFTER_SALAH.map((s) => 0)); }}>Do it again</button>
      </div>
    );
  }

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={onBack}>‹</button>
        <h2>🤲 After Salah</h2>
      </div>
      <div className="q-area">
      <div className="progress" style={{ height: 8, marginBottom: 14 }}>
        <i style={{ width: `${(idx / AFTER_SALAH.length) * 100}%` }} />
      </div>
      <div className="muted" style={{ fontSize: 12, fontWeight: 800, marginBottom: 12 }}>{idx + 1} of {AFTER_SALAH.length} · After Salah 🤲</div>

      <div className="ayah-box" style={{ padding: '26px 18px' }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 700, fontSize: 20 }}>{step.title}</div>
        <div className="arabic" style={{ fontSize: 32, marginTop: 14, color: 'var(--emerald-deep)', direction: 'rtl', lineHeight: 1.6 }}>{step.arabic}</div>
        <div className="ayah-tr" style={{ fontStyle: 'italic', color: 'var(--gold-deep)', fontWeight: 700 }}>{step.transliteration}</div>
        <div className="en" style={{ fontWeight: 600, marginTop: 8 }}>{step.meaning}</div>

        {typeof step.count === 'number' && step.count > 1 && (
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
            {Array.from({ length: step.count }).map((_, i) => (
              <button key={i} onClick={tick} style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid var(--sand-line)', background: i < counts[idx] ? 'var(--emerald)' : 'var(--card)', fontSize: 16, cursor: 'pointer' }}>
                {i < counts[idx] ? '✓' : ''}
              </button>
            ))}
          </div>
        )}
        {typeof step.count === 'number' && step.count <= 1 && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <span className="badge-pill badge-done">Say {step.count} time</span>
          </div>
        )}
        {typeof step.count === 'string' && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <span className="badge-pill badge-done">Recite {step.count}</span>
          </div>
        )}
      </div>

      <div className="q-prompt" style={{ fontSize: 14, cursor: 'pointer', marginTop: 12 }} onClick={() => setShowWhy((s) => !s)}>
        Why this? {showWhy ? '▲' : '▼'}
      </div>
      {showWhy && (
        <div className="card" style={{ marginTop: 8, background: 'var(--emerald-soft)' }}>
          <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6, color: 'var(--emerald-deep)' }}>{step.why}</p>
        </div>
      )}

      <div className="lesson-foot" style={{ position: 'static', padding: '16px 0 0', background: 'transparent', border: 'none' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn secondary" style={{ flex: 1 }} onClick={() => setCounts((c) => c.map((v, i) => (i === idx ? 0 : v)))}>↺ Reset</button>
          <button className="btn" style={{ flex: 1 }} disabled={!countDone && typeof step.count === 'number' && step.count > 1} onClick={() => (isLast ? setFinished(true) : setIdx((i) => i + 1))}>
            {isLast ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}

// ---- SECTION 3: What Am I Saying (short + full) ----
function WhatAmISaying() {
  const [openIdx, setOpenIdx] = useState(null);
  const all = [...PHRASES, ...PHRASES_FULL];

  return (
    <div style={{ marginTop: 26 }}>
      <div className="q-prompt" style={{ fontSize: 15 }}>💬 What Am I Saying in Salah?</div>
      <p className="muted" style={{ fontSize: 13, fontWeight: 600 }}>Every phrase, word by word. Tap a card to expand.</p>

      {all.map((p, i) => {
        const open = openIdx === i;
        // Handle both data shapes.
        const arabic = p.ar || p.arabic || '';
        const trans = p.tl || p.transliteration || '';
        const meaning = p.meaning || '';
        const insight = p.insight || '';
        const phrase = p.phrase || p.title || '';
        const context = p.context || '';
        const words = p.words || (p.word_by_word || []).map((w) => [w.arabic, w.meaning]) || [];
        return (
          <div key={i} className="card" style={{ margin: '10px 0', padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {p.contextEmoji && <span>{p.contextEmoji}</span>}
              <div>
                <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 700, fontSize: 15 }}>{phrase}</div>
                {context && <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>{context}</div>}
              </div>
              <span className="muted" style={{ marginLeft: 'auto', cursor: 'pointer', fontWeight: 800 }} onClick={() => setOpenIdx(open ? null : i)}>
                {open ? '▲' : '▼'}
              </span>
            </div>

            {open && (
              <div style={{ marginTop: 12 }}>
                {arabic && <div className="arabic" style={{ fontSize: 26, color: 'var(--emerald-deep)', direction: 'rtl', lineHeight: 1.6, textAlign: 'center' }}>{arabic}</div>}
                {trans && <div className="ayah-tr" style={{ textAlign: 'center', fontStyle: 'italic' }}>{trans}</div>}
                {meaning && <div className="en" style={{ fontWeight: 600, marginTop: 8, lineHeight: 1.6 }}>{meaning}</div>}

                {words.length > 0 && (
                  <>
                    <div className="q-prompt" style={{ fontSize: 13, cursor: 'pointer', marginTop: 10 }} onClick={() => setOpenIdx((o) => (o === `${i}-w` ? i : `${i}-w`))}>
                      📖 Word by word {openIdx === `${i}-w` ? '▲' : '▼'}
                    </div>
                    {openIdx === `${i}-w` && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                        {words.map((w, wi) => {
                          const ar = Array.isArray(w) ? w[0] : w.arabic;
                          const mn = Array.isArray(w) ? w[1] : w.meaning;
                          return (
                            <div key={wi} className="wbw-pill">
                              <span className="wbw-ar">{ar}</span>
                              <span className="wbw-mn">{mn}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

                {insight && (
                  <div className="card mt" style={{ background: 'var(--gold-soft)', marginTop: 10 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.6, color: 'var(--gold-deep)' }}>💡 {insight}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
