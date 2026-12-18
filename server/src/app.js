import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { getConfig } from './controllers/catalogController.js';
import { categoryRouter, promoRouter, storeRouter } from './routes/catalogRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

/** Builds the Express app (kept separate from server.js so it's easy to test). */
export function createApp() {
  const app = express();

  // Hosted behind a proxy on Vercel/Render (correct client IP for rate limits).
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Slow down repeated login/register attempts.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again later.' },
  });

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/api/config', getConfig);

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRouter);
  app.use('/api/stores', storeRouter);
  app.use('/api/promos', promoRouter);
  app.use('/api/orders', orderRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
