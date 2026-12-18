/**
 * Vercel serverless entry point.
 *
 * Vercel routes every `/api/*` request to this function (see root `vercel.json`).
 * Locally the same Express app runs as a normal long-lived server in
 * `server/src/server.js`.
 */
import mongoose from 'mongoose';
import { createApp } from '../server/src/app.js';
import { initializeDatabase } from '../server/src/bootstrap.js';
import { useInMemoryDb } from '../server/src/config/env.js';

const app = createApp();
let readyPromise = null;

/** Connect + seed once per warm function instance. */
function ensureDatabase() {
  // Reuse the cached promise while connecting (2) or connected (1).
  // If the connection was lost (0), reconnect on the next request.
  if (readyPromise && mongoose.connection.readyState !== 0) {
    return readyPromise;
  }

  readyPromise = (async () => {
    if (useInMemoryDb) {
      throw new Error(
        'MONGO_URI is not configured. Add your MongoDB Atlas connection string in the Vercel project settings, then redeploy.'
      );
    }
    await initializeDatabase();
  })().catch((error) => {
    // Allow a later request to retry after a transient failure.
    readyPromise = null;
    throw error;
  });

  return readyPromise;
}

export default async function handler(req, res) {
  // Express routes all start with `/api`. Vercel normally forwards the
  // original URL, but normalise just in case it passes the rewritten path.
  const url = req.url || '/';
  if (url !== '/api' && !url.startsWith('/api/') && !url.startsWith('/api?')) {
    req.url = `/api${url === '/' ? '' : url}`;
  }

  try {
    await ensureDatabase();
  } catch (error) {
    console.error('[api] Database unavailable:', error);
    // Use plain Node response methods so this works in any serverless runtime.
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        message: error.message || 'Database is unavailable. Check the deployment logs.',
      })
    );
    return;
  }

  app(req, res);
}
