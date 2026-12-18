import dotenv from 'dotenv';

dotenv.config();

/** Read a number from env with a fallback default. */
function numberFromEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

/**
 * All environment-driven settings live here so the rest of the code never
 * touches `process.env` directly. This makes it obvious what the server needs.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: numberFromEnv('PORT', 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'memory',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Use "none" when the client and API are deployed on different sites (requires HTTPS).
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',

  admin: {
    name: process.env.ADMIN_NAME || 'KFC Admin',
    email: process.env.ADMIN_EMAIL || 'admin@kfc.local',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
  },

  // Business rules (amounts are in PKR)
  deliveryFee: numberFromEnv('DELIVERY_FEE', 150),
  freeDeliveryThreshold: numberFromEnv('FREE_DELIVERY_THRESHOLD', 1500),
};

// Vercel sets VERCEL=1 on every deployment, so cookies stay `secure` there
// even if NODE_ENV is not set in the dashboard.
export const isProduction = env.nodeEnv === 'production' || process.env.VERCEL === '1';
export const useInMemoryDb = env.mongoUri === 'memory';
