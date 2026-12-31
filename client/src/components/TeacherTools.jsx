import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function TeacherTools() {
  const [classes, setClasses] = useState([]);
  const [homework, setHomework] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [roster, setRoster] = useState(null);
  const [newClass, setNewClass] = useState('');
  const [addUser, setAddUser] = useState('');
  const [hw, setHw] = useState({ title: '', classId: '' });
  const [msg, setMsg] = useState('');

  async function refresh() {
    const [c, h] = await Promise.all([api.get('/teacher/classes'), api.get('/teacher/homework')]);
    setClasses(c.classes);
    setHomework(h.homework);
  }
  useEffect(() => { refresh().catch(() => {}); }, []);

  async function createClass() {
    if (!newClass) return;
    await api.post('/teacher/classes', { name: newClass });
    setNewClass('');
    refresh();
  }

  async function openClass(id) {
    setSelectedClass(id);
    const d = await api.get(`/teacher/classes/${id}`);
    setRoster(d);
  }

  async function addMember() {
    if (!addUser || !selectedClass) return;
    await api.post(`/teacher/classes/${selectedClass}/members`, { username: addUser.trim() });
    setAddUser('');
    openClass(selectedClass);
  }

  async function assignHomework() {
    if (!hw.title) return;
    await api.post('/teacher/homework', { title: hw.title, detail: hw.detail, dueDate: hw.dueDate, classId: hw.classId || null });
    setHw({ title: '', classId: '', detail: '', dueDate: '' });
    setMsg('Homework assigned ✓');
    refresh();
    setTimeout(() => setMsg(''), 2500);
  }

  return (
    <div className="card mt">
      <h2 style={{ marginTop: 0 }}>🏫 Classes &amp; Homework</h2>

      {/* Create class */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={newClass} onChange={(e) => setNewClass(e.target.value)} placeholder="New class name (e.g. Sat Madrassah B)" style={{ flex: 1, minWidth: 200, padding: '11px 12px', borderRadius: 12, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)', fontWeight: 700 }} />
        <button className="btn" onClick={createClass}>Create</button>
      </div>

      {/* Class list */}
      {classes.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {classes.map((c) => (
            <button key={c.id} className="btn secondary" onClick={() => openClass(c.id)}>
              {c.name} ({c.memberCount})
            </button>
          ))}
        </div>
      )}

      {/* Roster */}
      {roster && (
        <div style={{ borderTop: '1px dashed var(--sand-line)', marginTop: 12, paddingTop: 12 }}>
          <strong>Members of {roster.class.name}</strong>
          <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
            <input value={addUser} onChange={(e) => setAddUser(e.target.value)} placeholder="Kid's username" style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)' }} />
            <button className="btn secondary" onClick={addMember}>Add</button>
          </div>
          {roster.kids.map((k) => (
            <div key={k.id} className="row" style={{ marginBottom: 6 }}>
              <div className="grow"><strong>{k.username}</strong> <span className="badge">age {k.age ?? '?'}</span></div>
              <span className="badge">⭐ {k.total_xp}</span>
              <span className="badge">📖 {k.surahs}/114</span>
            </div>
          ))}
        </div>
      )}

      {/* Assign homework */}
      <div style={{ borderTop: '1px dashed var(--sand-line)', marginTop: 12, paddingTop: 12 }}>
        <strong>Assign homework</strong>
        {msg && <div className="alert success mt">{msg}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <input value={hw.title} onChange={(e) => setHw({ ...hw, title: e.target.value })} placeholder="e.g. Learn An-Nas by Friday" style={{ flex: 2, minWidth: 180, padding: '9px 12px', borderRadius: 10, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)' }} />
          <select value={hw.classId} onChange={(e) => setHw({ ...hw, classId: e.target.value })} style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)', fontWeight: 700 }}>
            <option value="">Whole class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={hw.dueDate} onChange={(e) => setHw({ ...hw, dueDate: e.target.value })} style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '1.5px solid var(--sand-line)', background: 'var(--card)', color: 'var(--ink)' }} />
          <button className="btn" onClick={assignHomework}>Assign</button>
        </div>

        {/* Homework list with completion */}
        {homework.length > 0 && (
          <div className="list mt">
            {homework.map((h) => (
              <div key={h.id} className="row">
                <div className="grow">
                  <strong>{h.title}</strong>
                  <div className="badge">{h.class_name ? `Class: ${h.class_name}` : `For: ${h.kid_name}`}{h.due_date ? ` · due ${h.due_date}` : ''}</div>
                </div>
                {h.class_id ? (
                  <span className="badge-pill badge-done">{h.doneCount ?? 0}/{h.totalCount ?? 0} done</span>
                ) : (
                  <span className="badge-pill badge-done">{h.status}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
