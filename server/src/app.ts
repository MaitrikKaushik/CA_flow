import express from 'express';
import cors from 'cors';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { env } from './config/env';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [env.CORS_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Mount API v1
  app.use('/api/v1', routes);

  // Fallback 404 handler
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: 'API route not found',
      error: { code: 404, message: 'Resource not found' },
    });
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
