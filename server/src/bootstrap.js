import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { ROLES } from './config/constants.js';
import { validateProductionEnv } from './config/env.js';
import { Category } from './models/Category.js';
import { User } from './models/User.js';
import { seedDatabase } from './seed.js';

const SEED_LOCK_ID = 'seed';
const SEED_LOCK_TTL_MS = 60_000;
const SEED_WAIT_MS = 25_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Seeds an empty database exactly once, even when several serverless
 * instances boot at the same time. A short-lived lock document in MongoDB
 * makes only one instance run the destructive seed while the others wait
 * for it to finish.
 */
async function isDatabaseReady() {
  if ((await Category.countDocuments()) === 0) return false;
  // A previous seed may have crashed after inserting categories but before
  // creating the admin account, so check for an admin too.
  return Boolean(await User.exists({ role: ROLES.ADMIN }));
}

async function ensureSeeded() {
  if (await isDatabaseReady()) return false;

  const locks = mongoose.connection.db.collection('_bootstrap_locks');
  const deadline = Date.now() + SEED_WAIT_MS;

  while (Date.now() < deadline) {
    // Remove a lock left behind by an instance that crashed mid-seed.
    await locks.deleteOne({ _id: SEED_LOCK_ID, expiresAt: { $lt: new Date() } });

    try {
      await locks.insertOne({
        _id: SEED_LOCK_ID,
        expiresAt: new Date(Date.now() + SEED_LOCK_TTL_MS),
      });
    } catch (error) {
      if (error?.code !== 11000) throw error;
      // Another instance is seeding right now - wait and check again.
      await sleep(1000);
      continue;
    }

    try {
      if (!(await isDatabaseReady())) {
        await seedDatabase();
        return true;
      }
      return false;
    } finally {
      await locks.deleteOne({ _id: SEED_LOCK_ID });
    }
  }

  throw new Error('Timed out waiting for the demo data seed to finish.');
}

/**
 * Connects to the database and seeds the demo menu if it is empty.
 * Returns true when demo data was just seeded.
 * Used by both the local Express server and the Vercel serverless function.
 */
export async function initializeDatabase() {
  validateProductionEnv();
  await connectDB();
  return ensureSeeded();
}
