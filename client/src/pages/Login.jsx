import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // WHY: the existing /api/auth/login accepts either a username or an email,
  // so one input is enough here. The server checks the bcrypt hash.
  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.username, form.password, true);
      navigate(user.role === 'kid' ? '/app' : user.role === 'admin' ? '/admin' : '/parent');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="onboard">
      <div className="onboard-stage">
        <div className="onboard-screen">
          <h1 className="onboard-title">Welcome back</h1>
          <form onSubmit={onSubmit} className="onboard-form">
            <input
              className="onboard-input"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Email or username"
              autoComplete="username"
              required
            />
            <input
              className="onboard-input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password"
              autoComplete="current-password"
              required
            />
            {error && <div className="alert error">{error}</div>}
            <button className="onboard-cta" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <Link className="onboard-link" to="/forgot">Forgot password?</Link>
        </div>
      </div>
    </div>
  );
}
