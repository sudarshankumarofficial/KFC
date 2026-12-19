import dotenv from 'dotenv';

dotenv.config();

/** Read a number from env with a fallback default. */
function numberFromEnv(name, fallback) {
  const raw = process.env[name];
  const value = Number(raw);
  return raw !== undefined && raw !== '' && Number.isFinite(value) ? value : fallback;
}

// Vercel sets VERCEL=1 on every deployment, so treat it as production even if
// NODE_ENV is not set in the dashboard.
export const isProduction =
  process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';

// Sensitive development fallbacks. Production refuses to run with these.
const DEV_JWT_SECRET = 'dev-only-secret';
const DEV_ADMIN_EMAIL = 'admin@kfc.local';
const DEV_ADMIN_PASSWORD = 'Admin@12345';

/**
 * In production, use CLIENT_URL when set, otherwise fall back to the URL
 * Vercel assigns to the deployment. Locally, fall back to the Vite dev server.
 */
function resolveClientUrl() {
  const configured = process.env.CLIENT_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (vercelHost) return `https://${vercelHost}`;
  return 'http://localhost:5173';
}

/**
 * All environment-driven settings live here so the rest of the code never
 * touches `process.env` directly. This makes it obvious what the server needs.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: numberFromEnv('PORT', 5000),
  clientUrl: resolveClientUrl(),
  mongoUri: process.env.MONGO_URI || 'memory',
  jwtSecret: process.env.JWT_SECRET || DEV_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Use "none" when the client and API are deployed on different sites (requires HTTPS).
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',

  admin: {
    name: process.env.ADMIN_NAME || 'KFC Admin',
    email: process.env.ADMIN_EMAIL || DEV_ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD || DEV_ADMIN_PASSWORD,
  },

  // Business rules (amounts are in PKR)
  deliveryFee: numberFromEnv('DELIVERY_FEE', 150),
  freeDeliveryThreshold: numberFromEnv('FREE_DELIVERY_THRESHOLD', 1500),
};

export const useInMemoryDb = env.mongoUri === 'memory';

/**
 * Fails fast when required production settings are missing, invalid, or still
 * using development defaults. Called before the server connects to the database,
 * from both the long-lived local server and the Vercel serverless handler.
 */
export function validateProductionEnv() {
  if (!isProduction) return;

  const problems = [];

  if (useInMemoryDb) {
    problems.push('MONGO_URI must be set to your MongoDB Atlas connection string (not "memory").');
  } else if (!/^mongodb(\+srv)?:\/\//.test(env.mongoUri)) {
    problems.push('MONGO_URI must start with mongodb:// or mongodb+srv://.');
  }

  if (!process.env.JWT_SECRET || env.jwtSecret === DEV_JWT_SECRET) {
    problems.push('JWT_SECRET must be set to a long random string.');
  } else if (env.jwtSecret.length < 32) {
    problems.push('JWT_SECRET must be at least 32 characters long.');
  }

  if (!process.env.ADMIN_EMAIL || env.admin.email === DEV_ADMIN_EMAIL) {
    problems.push('ADMIN_EMAIL must be set to a real admin email address.');
  }

  if (!process.env.ADMIN_PASSWORD || env.admin.password === DEV_ADMIN_PASSWORD) {
    problems.push('ADMIN_PASSWORD must be set to a unique, strong password.');
  } else if (env.admin.password.length < 8) {
    problems.push('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  if (!process.env.CLIENT_URL && !vercelHost) {
    problems.push('CLIENT_URL must be set to your public site URL.');
  } else if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(env.clientUrl)) {
    problems.push('CLIENT_URL must be your public URL (not localhost) in production.');
  }

  if (problems.length > 0) {
    throw new Error(
      `Invalid production environment configuration:\n- ${problems.join('\n- ')}`
    );
  }
}
