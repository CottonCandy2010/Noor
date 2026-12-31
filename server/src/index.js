import 'dotenv/config';
import { createApp } from './app.js';
import { seedIfNeeded } from './seed/run.js';

const PORT = process.env.PORT || 4000;

// WHY: A fresh database needs its initial content. If surahs already exist,
// seedIfNeeded returns without writing, so restarts never overwrite data.
seedIfNeeded();

const app = createApp();

app.listen(PORT, () => {
  console.log(`🌙 Noor server listening on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
