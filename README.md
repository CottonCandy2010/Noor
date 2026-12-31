# 🌙 Noor

A warm, playful Islamic learning app for kids. Learn the Qur'an (Hifz), the 25
prophets, the 99 Names of Allah, and keep up with daily prayer times — with XP,
streaks, hearts and a parent/teacher dashboard.

Built from the **Noor content specification**.

## Tech stack

| Layer    | Choice                                              |
| -------- | --------------------------------------------------- |
| Frontend | React 18 + Vite + React Router                      |
| Backend  | Node + Express                                      |
| Database | SQLite via Node's built-in `node:sqlite` — **no native compilation**, works on any Node 22.5+ (incl. v26) |
| Auth     | bcrypt password hashing + cookie sessions           |
| Content  | `alquran.cloud` API (all verses/translations) + seeded prophets & 99 names |
| Namaz    | `Aladhan` API (free, no key) — live, cached per day |

## Project layout

```
noor/
├── server/
│   ├── src/
│   │   ├── index.js            # entrypoint
│   │   ├── app.js              # express app + middleware wiring
│   │   ├── db.js               # schema + migrations (SQLite)
│   │   ├── middleware/auth.js  # session/role guards + child access control
│   │   ├── routes/
│   │   │   ├── auth.js         # register, login, logout, forgot/reset
│   │   │   ├── user.js         # profile update, link kids, linked list
│   │   │   ├── namaz.js        # Aladhan proxy + reverse-geocode + cache
│   │   │   ├── content.js      # surahs (alquran.cloud), prophets, names
│   │   │   ├── progress.js     # XP/streak/hearts, SRS, child views
│   │   │   └── admin.js        # admin overview
│   │   └── seed/               # run.js + content data
│   │       ├── surahs.js       # 114 surah metadata
│   │       ├── prophets.js     # 25 prophets (stories + quizzes)
│   │       └── names.js        # 99 Names of Allah
│   └── data/                   # SQLite file lives here (gitignored)
└── client/
    └── src/
        ├── main.jsx, App.jsx, api.js
        ├── theme.jsx           # light/dark, localStorage persisted
        ├── AuthContext.jsx
        ├── components/NamazWidget.jsx
        └── pages/              # Landing, Register, Login, Dashboard, Hifz,
                                # SurahView, Prophets, ProphetView, Names, Namaz,
                                # ParentDashboard, AdminDashboard
```

## Getting started

### 1. Backend

```bash
cd server
cp .env.example .env          # then edit SESSION_SECRET
npm install
npm run seed                  # seeds only when the surahs table is empty
npm run dev                   # http://localhost:4000
```

Set `ADMIN_PASSWORD` in `server/.env` to create the initial admin account(s).
If it is unset or blank, admin creation is skipped. The server also seeds an
empty database automatically on startup and never re-seeds existing surahs.

### 2. Frontend

```bash
cd client
npm install
npm run dev                   # http://localhost:5173 (proxies /api -> :4000)
```

Open http://localhost:5173, register a kid or parent, and explore.

## Feature → spec mapping

| Feature (from the 35)              | Status | Where |
| ---------------------------------- | ------ | ----- |
| Daily Challenge Mode               | ✅     | `routes/gamify.js`, `pages/Challenge.jsx` |
| Boss Battle (every 5 surahs)       | ✅     | `routes/gamify.js`, `pages/BossBattle.jsx` |
| Combo Multiplier (2x/3x)           | ✅     | `pages/SurahView.jsx` |
| Streak Freeze (50 XP)              | ✅     | `routes/gamify.js`, `pages/Dashboard.jsx` |
| Hifz Certificate (print on 100%)   | ✅     | `pages/SurahView.jsx` (printable) |
| Avatar Builder (XP unlocks)        | ✅     | `pages/AvatarBuilder.jsx`, `components/Avatar.jsx` |
| Du'ā of the Day                    | ✅     | `routes/lifestyle.js`, `seed/duas.js` |
| Hijri Calendar + events            | ✅     | `routes/lifestyle.js` (Aladhan) |
| Translation Toggle (EN/UR/FR/AR)   | ✅     | `routes/content.js`, `pages/SurahView.jsx` |
| Mistake Journal / Review inbox     | ✅     | `routes/progress.js`, `pages/Mistakes.jsx` |
| Class Groups + Homework Setter     | ✅     | `routes/teacher.js`, `components/TeacherTools.jsx` |
| Badges collection                  | ✅     | `routes/gamify.js`, `components/HomeWidgets.jsx` |
| Analytics Dashboard (owner)        | ✅     | `routes/admin.js`, `pages/AdminDashboard.jsx` |
| PWA install + offline shell        | ✅     | `public/manifest.json`, `public/sw.js` |
| Confidence checklist (⚪🔴🟡🟢)      | ✅     | `routes/progress.js`, `pages/Hifz.jsx` |
| Favorite-colour theming (pink/blue/…) | ✅  | `theme.jsx`, `pages` (accent override) |
| Mishary Alafasy recitation audio   | ✅     | `pages/SurahView.jsx` (per-ayah play) |
| Slim top bar + bottom nav          | ✅     | `App.jsx`, `styles.css` |
| Tajweed colour coding 🎨           | ✅     | `routes/content.js` (quran-tajweed edition), `pages/SurahView.jsx` |
| Word-by-word mode 🔍               | ✅     | `routes/content.js` (Quran.com v4, cached), `pages/SurahView.jsx` |
| Nasheeds & Naat (Arabic/Urdu/English) | ✅ | `routes/nasheeds.js` (bundled catalog on jsDelivr CDN), `pages/Nasheeds.jsx` |
| AI Conversation Tutor 💬           | ✅     | `routes/ai.js`, `pages/Tutor.jsx` (verified-content engine; optional LLM) |
| Story Generator for Parents 📖     | ✅     | `routes/ai.js`, `components/StoryGenerator.jsx` |
| Noor Passport 🛂 (7 heritage regions + stamps) | ✅ | `routes/passport.js`, `pages/Passport.jsx`, stamp tiers in `routes/progress.js` |
| Seerah Timeline ⏳ (25 events, cross-world Qur'an links) | ✅ | `routes/seerah.js`, `pages/Seerah.jsx`, `seed/seerah.js` |
| Ultimate Surah Memoriser 🎯 (5 stages, offline bundle, SM-2) | ✅ | `routes/lesson.js`, `pages/Memorise.jsx`, `pages/ReviewInbox.jsx`, `bundle.js` (Juz Amma baked in) |
| Design System v2 (exact palette, world colours, theme pill, dark Namaz card, layered SVG avatar) | ✅ | `styles.css`, `theme.jsx`, `components/Avatar.jsx`, `components/NamazWidget.jsx`, `App.jsx` |
| Emoji identity card avatar 🎭 (4-slot, XP-unlock symbols) | ✅ | `components/Avatar.jsx`, `pages/AvatarBuilder.jsx` |
| Seerah single-column timeline (golden thread left, in Prophets) | ✅ | `pages/Seerah.jsx`, `pages/Prophets.jsx` |
| 99 Names flashcard deck 🃏 (Browse/Study/Test, SM-2) | ✅ | `routes/names.js`, `pages/Names.jsx` |
| Simplified emoji avatar (5 slots × 5 choices, earned symbol) | ✅ | `components/Avatar.jsx`, `pages/AvatarBuilder.jsx` |
| Namaaz World 🕌 (Wudhu + Prayer Steps + What Am I Saying) | ✅ | `pages/NamazWorld.jsx`, `data/namaz.js` |
| Follow-along Wudhu & Salah (no quiz, count circles, "why?") | ✅ | `pages/NamazWorld.jsx`, `data/worship.js` |
| Duas library 🤲 (10 folders, today's dua, search, bookmarks, sources) | ✅ | `pages/Duas.jsx`, `data/duas.js` |
| *(Remaining 21 features — see roadmap below)* | 🔜  | next milestones |

## Feature → spec mapping

| Feature                                | Status | Where |
| -------------------------------------- | ------ | ----- |
| Light/Dark theme toggle                | ✅     | `theme.jsx` + `styles.css` |
| Register page                          | ✅     | `pages/Register.jsx`, `routes/auth.js` |
| Login + sessions                       | ✅     | `pages/Login.jsx`, `routes/auth.js` |
| Password hashing (bcrypt)              | ✅     | `routes/auth.js` |
| Location-based namaz times (Aladhan)   | ✅     | `routes/namaz.js`, `components/NamazWidget.jsx` |
| GPS auto-detect                        | ✅     | `NamazWidget.jsx` (geolocation + reverse geocode) |
| 114 surahs content (alquran.cloud)     | ✅     | `routes/content.js` |
| 25 prophet stories                     | ✅     | `seed/prophets.js` |
| 99 names data                          | ✅     | `seed/names.js` |
| Parent/Teacher dashboard               | ✅     | `pages/ParentDashboard.jsx` |
| XP + streak + hearts                   | ✅     | `routes/progress.js` |
| Spaced repetition (Hifz)               | ✅     | `routes/progress.js` (next_review scheduling) |
| AI hints + distractors                 | 🟡     | Distractors generated from real content client-side; plug in an LLM in `routes/progress.js` / quiz builders |
| Admin sees everything                  | ✅     | `pages/AdminDashboard.jsx`, `routes/admin.js` |
| Deploy to live URL                     | 🟡     | Build steps ready; see below |

## Deployment notes

- **Production build**: `cd client && npm run build` → serve `client/dist` from Express
  (add a static handler) or a CDN.
- **Postgres swap**: replace `server/src/db.js` with a `pg` Pool using the same schema.
- **Database**: uses Node's built-in `node:sqlite` (Node 22.5+), so there is **no**
  `node-gyp`/native build — installs instantly on the newest Node versions too.
- **Session store**: swap the default MemoryStore for `connect-pg-simple`/Redis.
- **Email**: `forgot-password` currently validates + stores a reset flag on the
  session; wire it to a real email service for production.
- **AI layer (M5)**: the quiz/hint system already supports pluggable distractors;
  replace the local "shuffle real content" helper with an LLM call to generate
  wrong-answer options (never the story/content itself).

## API overview

| Endpoint | Purpose |
| -------- | ------- |
| `GET /api/health` | liveness |
| `POST /api/auth/register`, `/login`, `/logout` | auth |
| `POST /api/auth/forgot-password`, `/reset-password` | password reset |
| `GET/PATCH /api/user/me`, `POST /api/user/link`, `GET /api/user/linked` | profile + kids |
| `GET /api/namaz/today`, `/geocode`, `/methods` | prayer times |
| `GET /api/content/surahs`, `/surah/:n`, `/prophets`, `/prophet/:id`, `/names`, `/names/:n` | content |
| `GET /api/progress/overview`, `/surah`, `/prophet`, `/names`; `POST /api/progress/...` | learning + gamification |
| `GET /api/progress/child/:id` | parent views a kid |
| `GET /api/admin/overview`, `/user/:id`, `/analytics` | admin |
| `POST/GET /api/gamify/challenge`, `/boss`, `/freeze`, `/badges` | engagement |
| `GET/POST /api/lifestyle/dua`, `/hijri` | lifestyle |
| `POST/GET /api/teacher/classes`, `/homework` | teacher tools |
| `POST/GET /api/progress/mistake`, `/mistakes`, `/homework` | review + homework |

## Dashboard & Prayers UI (latest)
- Prayer Times page: **5-prayer checklist** (tick each after praying), live + cached, next-prayer + countdown, Hijri date.
- Dashboard quick actions trimmed to **Review, Freeze, Daily Challenge, Avatar**.
- **AI Tutor, Nasheeds, Passport** are now world-style boxes on the home screen (like Memorise).
- **Seerah Timeline** lives inside Prophet Stories.
- **99 Names** is a flippable flashcard deck (Browse / Study / Test).

## Arabic Alphabet (Alif Baa Taa) 🌟
- Fifth "START HERE" world card, sits above the others.
- **29 letters** × 4 stages: Meet It → Recognise It → Read It (find the letter in a real word) → Trace It.
- **Harakat** (vowel marks) mini-module.
- **Crescent star map** — 29 stars; complete all to fill the crescent ☪️.
- **Smart lock**: other worlds only lock for brand-new users with no progress, until alphabet is 50%+ complete.
- Progress saved in the browser (localStorage).

## Home grid & navigation (latest)
- **8 even world boxes**, all distinct colours: Memorise (emerald), Prayer (blue), Prophets (amber), Names (violet), Alphabet (teal), Duas (gold), League Tables (coral), AI Tutor (indigo). Plus secondary Nasheeds (pink) + Passport (slate) boxes.
- **Prayer landing page** folds in the learning modules — Wudhu / Salah / Duas as hyperlinks (no separate Namaaz hub).
- **League Tables 🏆**: weekly XP leaderboard (family group + everyone), resets every Monday. Backed by a new `xp_events` table logged on every XP earn.

## Noor Nasheeds 🎵 (Spotify-style, Islamic soul)
- 6 screens: **Home/Discover, Search, Library, Playlist, Now Playing, Artist**.
- **Persistent mini player** across all pages when playing (with the vinyl-style spinning art on Now Playing).
- **Curated playlists** (Maher Zain, Arabic/English/Urdu, Ahmed Bukhatir, Al-Muqit, Zain Bhikha) + artist pages.
- **Like** system (❤️ saved in the browser) and user playlists (localStorage).
- Content: bundled real nasheeds on the jsDelivr CDN — human-curated Islamic artists only.
- Now Playing shows an **"About this nasheed"** historical context card for known tracks.

## Latest UI / navigation updates
- **Unlocked everything** — no alphabet gate; all worlds open for everyone.
- **Memorise world** now has two sub-tabs: **🗺️ Hifz Path** (Duolingo map) and **🎧 Full Surah Listening** (list of all surahs with a sequential whole-surah Alafasy player).
- **8 world boxes recoloured pastel**: Memorise (emerald), Prayer (red), Prophets (orange), Names (yellow), Alphabet (teal), Duas (blue), League (purple), AI Tutor (pink).
- **Alphabet UI** cleaned up: progress header card, more spacious crescent map, harakat as a grid.
- **AI Tutor LLM** — already server-side; set `AI_API_KEY` in `.env` to enable the real LLM (built-in verified engine remains the offline fallback).

## Quick Quest ⚡ (new)
- A fast, bite-sized rapid-fire quest: **6 mixed questions** on surahs, the 99 Names, and the prophets, with a 15s-per-question clock.
- **Combo multiplier** 🔥 (3+ in a row), XP reward (15 + 5/correct), and it **feeds the weekly League Tables**.
- Entry: gold **"⚡ Quick Quest"** button at the top of the home screen.

## Arabic Alphabet — simplified (See · Hear · Say)
- **Galaxy screen**: 29 big circles in a crescent. Gold ⭐ = learned, emerald (pulsing) = current, grey = locked (sequential unlock).
- **Letter screen**: one big letter, plain-English sound, a huge 🔊 hear-it button (device Arabic TTS), "found in" word example, and **"Got it ✓"** (only after hearing once).
- **Listen & Pick game** every 5 letters — 5 questions, 2x2 choices, no score, ends on a win.
- **3 vowel-mark cards** (Fathah/Kasrah/Dammah) after all 29.
- Tracing, four-form tables and grammar groups removed — audio is the core.

## Fixes & Guest mode (latest)
- **Fixed 99 Names crash** (guarded `activeGroup` when the deck hasn't loaded yet).
- **Fixed Alphabet crash** (old object-format saved progress was incompatible → `new Set(object)` threw; now resets stale data safely).
- **Guest mode** 🚀: "Continue as Guest" buttons on the landing page and login — creates/signs into a shared demo kid account for quick testing (backend `POST /api/auth/guest`).

## Responsive design system 🌊
- **Mobile-first**, 3 breakpoints (<768 / 768–1024 / >1024).
- **World grid**: 2 cols mobile → 4 cols tablet/desktop (centred).
- **Desktop (>1024px)**: bottom nav is hidden and replaced by a **left sidebar** (all worlds); content shifts right.
- **Memorise path**: single column mobile → zigzag on tablet → spread on desktop.
- **Alphabet crescent** grows on tablet/desktop.
- **Arabic text** gets a max-width cap on desktop so it doesn't stretch.
- **Touch vs mouse**: `@media (hover:hover)` for effects, `@media (pointer:coarse)` for bigger tap targets.
- **Font scaling** via CSS variables.
- **Desktop extras**: keyboard shortcut (Space = play/pause nasheed) + dynamic window title ("Memorise · Noor").
- **PWA**: `manifest.json` + `sw.js` already included → installable on phone & Mac.
- Also removed the **Duas** hyperlink from the Prayer box (it has its own box now).

## 99 Names & Alphabet fixes (latest)
- **99 Names**: now **flashcards only** — removed the Test & Study modes and all group locks. All 99 names freely browsable as a flip deck.
- **Alphabet crescent**: letters now render as **real positioned circles** along a proper 210°–330° arc (trig-calculated), centred in a well-proportioned container; circles scale 56→64→72px across mobile/tablet/desktop.
- **Below the crescent**: the Quick Game and Vowel Marks cards now sit **side-by-side on desktop** (stacked on mobile), and the Harakat mini-cards show name + example.

## Hifz map & Alphabet path (latest)
- **Hifz map**: now includes **landmark milestone nodes** (🌱 start, 🌙 first steps, 🕌 halfway Juz Amma, ⭐ Juz Amma complete, 🏆 summit) as bigger decorated circles along the Duolingo-style winding path, alongside the normal surah nodes + confidence cycle.
- **Alphabet**: replaced the crescent with a **snake path** — 29 circles in rows (5/row mobile, 10/row desktop via wrapping), alternating direction, each with a letter label below. No crescent metaphor, cleaner and more intuitive.

## Fix batch — dark mode, home layout, Hifz map, alphabet
- **Dark mode**: pastel world boxes now properly invert to deep saturated dark tones (not just slightly darker pastel); text/progress bars follow the light accent for contrast.
- **Home layout**: world cards are equal-height (grid `align-items:stretch`), landing world grid capped in width, auth buttons in a centred max-width column.
- **Hifz map**: nodes now zigzag (even=left, odd=right), an SVG **gold dashed polyline** connects the node centres, and a **scroll-driven terrain gradient** shifts from warm sand (start) to deep teal (summit) as you scroll.
- **Alphabet audio**: speech calls are direct-in-click-handler with `.catch`/error logging; voices load asynchronously (Chrome voiceschanged).

## Critical fixes (latest batch)
- **Alphabet "Found in" HTML bug**: fixed — the letter-example now renders the `<span class="found-glow">` via `dangerouslySetInnerHTML` (was showing raw HTML text).
- **Alphabet rows connected**: added an SVG snake polyline linking all 29 circles in snake order (completed gold / upcoming dashed grey).
- **Hifz map redesign**: all nodes equal 80px (current 88px pulsing, centred), done=gold star, locked=grey #D4CDB8 with 🔒 and `pointer-events:none` (not tappable; shows a "Complete X first" toast), surah name + ayah count below each, zigzag left/right, connecting SVG path (completed solid gold 4px / upcoming dashed grey 3px), scrolling gradient terrain background.
- **Dark mode**: proper deep dark palette via CSS variables (already in place); world boxes invert to deep tones. Added pre-paint theme script in index.html to prevent white flash.
- **Buttons & icons**: all buttons min-height 48px / radius 14px / 700 weight; sidebar icons 20px with 12px gap, 12x16 padding, 15px labels.
- **Home alignment**: world cards min-height 160px / padding 20px, equal-height grid; auth buttons centred max-width 420px, 52px tall.

## Critical bug fixes (latest)
- **Memorise/Hifz page crash**: fixed a React Hooks rule violation — `useState`/`useEffect` were declared AFTER an early `return <Navigate/>`, causing "Rendered more hooks than during the previous render" and a blank page. All hooks now declared at the top, before any early return.
- **Alphabet SVG path**: the snake connector was distorted into diagonal slashes because the SVG used `viewBox="0 0 100 100" preserveAspectRatio="none"` with pixel coordinates. Now uses pixel-space SVG (no viewBox), and the circles are rendered in **explicit alternating rows** (row-reverse on odd rows) so the visual AND the path both follow a true snake. Completed = solid gold, upcoming = dashed grey; redraws on resize.
- **Hifz SVG path**: removed the same `viewBox`/`preserveAspectRatio` distortion so the gold/dashed connecting line follows node positions correctly.
- **World card colours**: replaced the washed-out pastels with **rich saturated gradients** (Memorise=emerald, Prayer=blue, Prophets=amber, Names=violet, etc.) with white text + white progress bars for readability.

## Latest fixes
- **Memorise/Hifz page crash fixed**: the node `duo-conf` button referenced `c.dot`/`c.label` but `const c = CONF[conf]` was missing in the map callback → ReferenceError → blank page. Added it back; page now renders.
- **Alphabet**: removed the SVG connecting line entirely; letters now in a **straight, aligned grid** (5 per row, centred, evenly spaced).
- **World card colours**: restored **pastel** in light mode, with **proper dark opposites** in dark mode (deep saturated tones + light accent text/progress).
