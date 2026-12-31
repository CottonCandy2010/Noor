import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from './db.js';
import { loadUser } from './middleware/auth.js';

import authRouter from './routes/auth.js';
import userRouter from './routes/user.js';
import namazRouter from './routes/namaz.js';
import contentRouter from './routes/content.js';
import progressRouter from './routes/progress.js';
import gamifyRouter from './routes/gamify.js';
import lifestyleRouter from './routes/lifestyle.js';
import teacherRouter from './routes/teacher.js';
import nasheedsRouter from './routes/nasheeds.js';
import aiRouter from './routes/ai.js';
import passportRouter from './routes/passport.js';
import seerahRouter from './routes/seerah.js';
import lessonRouter from './routes/lesson.js';
import shopRouter from './routes/shop.js';
import namesRouter from './routes/names.js';
import leagueRouter from './routes/league.js';
import questRouter from './routes/quest.js';
import heartsRouter from './routes/hearts.js';
import adminRouter from './routes/admin.js';

migrate();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// WHY: resolve the React build from this file, not from the process working
// directory, so `npm start` works from either the project root or server/.
const clientDist = path.resolve(__dirname, '../../client/dist');
const clientIndex = path.join(clientDist, 'index.html');

export function createApp() {
  const app = express();
  // WHY: Behind one HTTPS reverse proxy, trust its forwarded protocol and host
  // headers so Express can recognize requests that need secure cookies.
  app.set('trust proxy', 1);
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
  app.use(express.json());

  app.use(
    session({
      name: 'noor.sid',
      secret: process.env.SESSION_SECRET || 'dev-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days; shorter if "remember me" off
      },
    })
  );

  app.use(loadUser);

  app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

  app.use('/api/auth', authRouter);
  app.use('/api/user', userRouter);
  app.use('/api/namaz', namazRouter);
  app.use('/api/content', contentRouter);
  app.use('/api/progress', progressRouter);
  app.use('/api/gamify', gamifyRouter);
  app.use('/api/lifestyle', lifestyleRouter);
  app.use('/api/teacher', teacherRouter);
  app.use('/api/nasheeds', nasheedsRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/passport', passportRouter);
  app.use('/api/seerah', seerahRouter);
  app.use('/api/lesson', lessonRouter);
  app.use('/api/shop', shopRouter);
  app.use('/api/names', namesRouter);
  app.use('/api/league', leagueRouter);
  app.use('/api/quest', questRouter);
  app.use('/api/hearts', heartsRouter);
  app.use('/api/admin', adminRouter);

  // WHY: serve the built React app from the same Express service as the API.
  // Static files (JS, CSS, icons) are served directly when they exist.
  app.use(express.static(clientDist));

  // WHY: unknown API routes must remain JSON 404s, never receive the React
  // HTML page. This handler runs before the SPA fallback below.
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // WHY: React Router pages such as /app/nasheeds need index.html on refresh.
  // Only non-API GET requests get this fallback; missing API routes stay JSON.
  app.get('*', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    if (!fs.existsSync(clientIndex)) return next();
    res.sendFile(clientIndex, (err) => {
      if (err) next(err);
    });
  });

  // 404 + error handler
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  });

  return app;
}
