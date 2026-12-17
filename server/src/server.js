import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, useInMemoryDb } from './config/env.js';
import { Category } from './models/Category.js';
import { seedDatabase } from './seed.js';

async function start() {
  await connectDB();
  if (useInMemoryDb) {
    console.log('Using in-memory MongoDB (data resets when the server stops).');
  }

  // First run on an empty database? Fill it with the demo menu + admin account.
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    console.log('Database is empty - seeding demo data...');
    await seedDatabase();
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
