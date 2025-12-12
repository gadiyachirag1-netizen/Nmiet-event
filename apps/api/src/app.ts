import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { etagJson } from './middleware/cache.js';
import { errorHandler, notFound } from './middleware/error.js';
import { categoriesRouter } from './routes/categories.js';
import { productsRouter } from './routes/products.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN?.split(',').map((s) => s.trim()) ?? true
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ ok: true });
  });

  app.use('/api', etagJson);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/products', productsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
