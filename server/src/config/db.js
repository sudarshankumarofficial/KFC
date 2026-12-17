import mongoose from 'mongoose';
import { env, useInMemoryDb } from './env.js';

let memoryServer = null;

/**
 * Connects to MongoDB.
 * - If MONGO_URI is `memory`, starts an in-memory MongoDB (great for local
 *   testing without an Atlas account). Data is lost when the server stops.
 * - Otherwise connects to the real MongoDB / Atlas URI from `.env`.
 */
export async function connectDB() {
  let uri = env.mongoUri;

  if (useInMemoryDb) {
    // Imported lazily so production installs don't need the dev dependency.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  await mongoose.connect(uri, { dbName: useInMemoryDb ? 'kfc' : undefined });
  return uri;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
