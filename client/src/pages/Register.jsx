import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { MAIN_EMOJIS } from '../components/Avatar.jsx';

// WHY: the step numbers live in one list so the progress bar and the
// "Continue" / "Back" logic never get out of sync with the questions.
const STEPS = [
  'who',      // 1. Who is learning?
  'age',      // 2. How old are you?
  'name',     // 3. What should we call you?
  'location', // 4. Where are you?
  'avatar',   // 5. Pick your look
  'goal',     // 6. What's your goal?
  'account',  // 7. Save your progress
  'welcome',  // after sign-up: short welcome screen
];

// WHY: one choice per screen keeps the UI simple for children and makes
// every tap target big. These lists are the only options available.
const ROLES = [
  { id: 'child', emoji: '🧒', label: 'Child', sub: 'I am learning' },
  { id: 'parent', emoji: '👩', label: 'Parent', sub: 'With my child' },
  { id: 'teacher', emoji: '👩‍🏫', label: 'Teacher', sub: 'With my class' },
];
const AGES = [
  { id: 'kid', emoji: '🧒', label: 'Kid', range: '3-12' },
  { id: 'teen', emoji: '🧑', label: 'Teen', range: '13-17' },
  { id: 'adult', emoji: '🧔', label: 'Adult', range: '18+' },
];
const GOALS = [
  { id: 'quran', emoji: '📖', label: "Learn the Qur'an" },
  { id: 'prayer', emoji: '🕌', label: 'Learn to pray' },
  { id: 'arabic', emoji: '🔤', label: 'Learn Arabic letters' },
  { id: 'all', emoji: '🌟', label: 'A bit of everything' },
];

// WHY: a child under 13 cannot give their own email for an account, so the
// last screen must ask for a parent's email instead. Teens and adults may
// use their own email. This helper is the single place that decides.
const isKid = (answers) => answers.ageGroup === 'kid';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1); // 1 = slide forward, -1 = slide back
  const [answers, setAnswers] = useState({
    role: '',
    ageGroup: '',
    name: '',
    locationPermission: 'skipped',
    latitude: null,
    longitude: null,
    avatar: MAIN_EMOJIS[0],
    goal: '',
    email: '',
    password: '',
    parentEmail: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState(null);
  const nameInput = useRef(null);

  // WHY: focus the name box automatically so a child can start typing
  // without an extra tap.
  useEffect(() => {
    if (STEPS[step] === 'name') nameInput.current?.focus();
  }, [step]);

  function set(key, value) {
    setAnswers((a) => ({ ...a, [key]: value }));
    setError('');
  }

  function next() {
    setDir(1);
    setError('');
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }
  function back() {
    setDir(-1);
    setError('');
    setStep((s) => Math.max(0, s - 1));
  }

  // WHY: take the browser's location ONLY when the child taps the button.
  // If they refuse or skip, we still continue with 'skipped' — location is
  // optional and must never block sign-up.
  function useMyLocation() {
    if (!navigator.geolocation) {
      set('locationPermission', 'denied');
      next();
      return;
    }
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAnswers((a) => ({
          ...a,
          locationPermission: 'granted',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
        next();
      },
      () => {
        setAnswers((a) => ({ ...a, locationPermission: 'denied' }));
        next();
      },
      { timeout: 8000 }
    );
  }

  // WHY: "Continue" stays disabled until the question on this screen has an
  // answer, so the user never taps forward into an empty step.
  function canContinue() {
    const key = STEPS[step];
    if (key === 'who') return !!answers.role;
    if (key === 'age') return !!answers.ageGroup;
    if (key === 'name') return answers.name.trim().length > 0;
    if (key === 'location') return true;
    if (key === 'avatar') return !!answers.avatar;
    if (key === 'goal') return !!answers.goal;
    if (key === 'account') {
      const email = (isKid(answers) ? answers.parentEmail : answers.email).trim();
      return email.length > 3 && answers.password.length >= 8;
    }
    return true;
  }

  // WHY: the backend already hashes passwords with bcrypt and creates the
  // session. We send the wizard answers as extra fields on the SAME existing
  // /api/auth/register route — no new auth route, no plain-text passwords.
  async function createAccount() {
    setError('');
    setBusy(true);
    try {
      // WHY: the age group gives us a safe numeric age for the existing
      // 'age' column, which the backend still requires for kid accounts.
      const approxAge = answers.ageGroup === 'kid' ? 8 : answers.ageGroup === 'teen' ? 15 : 25;
      const user = await register({
        username: answers.name.trim(),
        email: (isKid(answers) ? answers.parentEmail : answers.email).trim(),
        password: answers.password,
        role: answers.role || 'child',
        age: approxAge,
        ageGroup: answers.ageGroup,
        goal: answers.goal,
        locationPermission: answers.locationPermission,
        latitude: answers.latitude,
        longitude: answers.longitude,
        city: '',
        country: '',
        avatar: answers.avatar,
      });
      setWelcomeUser(user);
      // WHY: save the location and avatar too, through the existing profile
      // route; a failure here must not undo the account that was just made.
      api.patch('/user/me', {
        ageGroup: answers.ageGroup,
        goal: answers.goal,
        locationPermission: answers.locationPermission,
        latitude: answers.latitude,
        longitude: answers.longitude,
        avatar: answers.avatar,
      }).catch(() => {});
      setDir(1);
      setStep(STEPS.length - 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const key = STEPS[step];
  // WHY: thin progress bar measured against the 7 real questions (not the
  // welcome screen), so it fills to 100% exactly when the account is created.
  const pct = Math.round((Math.min(step, 7) / 7) * 100);
  const simple = isKid(answers); // WHY: simpler words for children under 13.

  return (
    <div className="onboard">
      <div className="onboard-top">
        <div className="onboard-nav">
          {step > 0 && key !== 'welcome' ? (
            <button className="onboard-back" onClick={back} aria-label="Go back">‹</button>
          ) : (
            <span className="onboard-back-spacer" />
          )}
          {key !== 'welcome' && <div className="onboard-progress"><span style={{ width: `${pct}%` }} /></div>}
        </div>
      </div>

      <div className="onboard-stage" key={step} data-dir={dir}>
        {key === 'who' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">Who is learning?</h1>
            <div className="onboard-cards">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  className={`onboard-card ${answers.role === r.id ? 'selected' : ''}`}
                  onClick={() => set('role', r.id)}
                >
                  <span className="onboard-card-emoji">{r.emoji}</span>
                  <span className="onboard-card-label">{r.label}</span>
                  <span className="onboard-card-sub">{r.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {key === 'age' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">How old are you?</h1>
            {/* WHY: the age group decides what the last screen asks for:
                kids (3-12) must give a parent's email, while teens and adults
                can use their own. It also helps us keep the wording simple
                for younger children. */}
            <div className="onboard-cards">
              {AGES.map((a) => (
                <button
                  key={a.id}
                  className={`onboard-card ${answers.ageGroup === a.id ? 'selected' : ''}`}
                  onClick={() => set('ageGroup', a.id)}
                >
                  <span className="onboard-card-emoji">{a.emoji}</span>
                  <span className="onboard-card-label">{a.label}</span>
                  <span className="onboard-card-sub">{a.range}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {key === 'name' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">What should we call you?</h1>
            <input
              ref={nameInput}
              className="onboard-input"
              value={answers.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Your name"
              maxLength={30}
            />
          </div>
        )}

        {key === 'location' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">Where are you?</h1>
            <p className="onboard-hint">{simple ? 'For your prayer times' : 'So we can show your prayer times'}</p>
            <button className="onboard-choice" onClick={useMyLocation}>📍 Use my location</button>
            <button className="onboard-link" onClick={() => { set('locationPermission', 'skipped'); next(); }}>Skip for now</button>
          </div>
        )}

        {key === 'avatar' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">Pick your look</h1>
            {/* WHY: reuse the exact same emojis as the existing avatar picker
                in AvatarBuilder, so the choice matches the app's avatar system. */}
            <div className="onboard-avatars">
              {MAIN_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  className={`onboard-avatar ${answers.avatar === emoji ? 'selected' : ''}`}
                  onClick={() => set('avatar', emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {key === 'goal' && (
          <div className="onboard-screen">
            <h1 className="onboard-title">What's your goal?</h1>
            <div className="onboard-cards onboard-cards-goal">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  className={`onboard-card ${answers.goal === g.id ? 'selected' : ''}`}
                  onClick={() => set('goal', g.id)}
                >
                  <span className="onboard-card-emoji">{g.emoji}</span>
                  <span className="onboard-card-label">{g.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {key === 'account' && (
          <div className="onboard-screen">
            {/* WHY: children under 13 give a parent's email; teens and adults
                give their own. The password is never stored in plain text —
                the existing backend hashes it with bcrypt. */}
            <h1 className="onboard-title">Save your progress</h1>
            <p className="onboard-hint">
              {simple
                ? "Ask a grown-up for their email"
                : 'Create your account to keep your stars and streaks'}
            </p>
            <input
              className="onboard-input"
              type="email"
              value={isKid(answers) ? answers.parentEmail : answers.email}
              onChange={(e) => set(isKid(answers) ? 'parentEmail' : 'email', e.target.value)}
              placeholder={simple ? "Parent's email" : 'Email'}
              autoComplete="email"
            />
            <input
              className="onboard-input"
              type="password"
              value={answers.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder={simple ? 'Password (8+ letters)' : 'Password (min 8 characters)'}
              minLength={8}
              autoComplete="new-password"
            />
            {error && <div className="alert error" style={{ marginTop: 10 }}>{error}</div>}
          </div>
        )}

        {key === 'welcome' && (
          <div className="onboard-screen onboard-welcome">
            <div className="onboard-welcome-emoji">🌙</div>
            <h1 className="onboard-title">Salam, {answers.name.trim()}! Your journey begins</h1>
            <button
              className="onboard-cta"
              onClick={() => navigate((welcomeUser?.role === 'kid' || !welcomeUser) ? '/app' : '/parent')}
            >Start</button>
          </div>
        )}
      </div>

      {key !== 'welcome' && (
        <div className="onboard-bottom">
          {key !== 'account' ? (
            <button className="onboard-cta" disabled={!canContinue()} onClick={next}>Continue</button>
          ) : (
            <button className="onboard-cta" disabled={!canContinue() || busy} onClick={createAccount}>
              {busy ? 'Creating…' : 'Create account'}
            </button>
          )}
          {key === 'who' && <Link className="onboard-link" to="/login">I already have an account</Link>}
        </div>
      )}
    </div>
  );
}
