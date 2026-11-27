import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { app } from './app.js';

// Log anything that slips through instead of dying silently
process.on('unhandledRejection', (reason) => console.error('[process] Unhandled rejection:', reason));

async function start() {
  // Listen right away so /api/health works and the client gets clean 503s while the DB connects
  app.listen(env.port, () => console.log(`[server] Listening on http://localhost:${env.port}`));

  try {
    await connectDB(env.mongoUri);
  } catch {
    console.error('[server] Fix MONGODB_URI in server/.env, then save a file to restart (nodemon).');
    process.exit(1);
  }
}

start();
