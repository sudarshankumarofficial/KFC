import { createApp } from './app.js';
import { initializeDatabase } from './bootstrap.js';
import { disconnectDB } from './config/db.js';
import { env, useInMemoryDb } from './config/env.js';

async function start() {
  const seeded = await initializeDatabase();
  if (useInMemoryDb) {
    console.log('Using in-memory MongoDB (data resets when the server stops).');
  }
  if (seeded) {
    console.log('Database was empty - seeded demo data.');
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`API running at http://localhost:${env.port}`);
    console.log(`Client URL: ${env.clientUrl}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
