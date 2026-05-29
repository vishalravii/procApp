import cors from 'cors';
import express, { type Express } from 'express';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const authRoutes = require('../routes/auth');
import requestsRoutes from './routes/requests';

export function createApp(): Express {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(
    cors({
      origin: corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json());

  app.use('/api/auth', authRoutes);
  app.use('/api/requests', requestsRoutes);
  app.use('/api/items', requestsRoutes);

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', message: 'Procu API is running' });
  });

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
  });

  return app;
}
