import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Landing() {
  const { user, guest } = useAuth();
  const navigate = useNavigate();

  // WHY: if someone is already signed in, don't show the welcome screen again.
  if (user?.role === 'kid') return <Navigate to="/app" replace />;
  if (user?.role === 'parent' || user?.role === 'teacher') return <Navigate to="/parent" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;

  // WHY: guest mode calls the existing /api/auth/guest route so the user can
  // try the app without making an account.
  async function enterAsGuest() {
    try {
      const u = await guest();
      navigate(u.role === 'kid' ? '/app' : '/parent');
    } catch (_) {}
  }

  return (
    <div className="noor-landing">
      <div className="noor-landing-inner">
        {/* WHY: one clear identity mark, centred, so the first thing a child
            sees is the Noor crescent — not a wall of choices. */}
        <div className="noor-landing-logo" aria-hidden="true">🌙</div>
        <h1 className="noor-landing-name">Noor</h1>
        <p className="noor-landing-line">Learn · Pray · Remember</p>

        {/* WHY: a single primary action removes decision fatigue for young
            learners; everything else is a small secondary text link. */}
        <Link className="noor-landing-cta" to="/register">Get started</Link>
        <Link className="noor-landing-link" to="/login">I already have an account</Link>
        <button className="noor-landing-link" onClick={enterAsGuest}>Try as guest</button>
      </div>
    </div>
  );
}
