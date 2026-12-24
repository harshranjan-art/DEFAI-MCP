import express from 'express';
import cors from 'cors';
import path from 'path';
import { logger } from '../utils/logger';

import authRoutes from './routes/auth';
import portfolioRoutes from './routes/portfolio';
import tradesRoutes from './routes/trades';
import marketsRoutes from './routes/markets';
import alertsRoutes from './routes/alerts';
import arbRoutes from './routes/arb';
import transactionsRoutes from './routes/transactions';
import quoteRoutes from './routes/quote';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/trades', tradesRoutes);
app.use('/api/markets', marketsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/arb', arbRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/quote', quoteRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'defai-api',
    version: '1.0.0',
    chain: 'BSC Testnet (97)',
    uptime: Math.floor(process.uptime()),
  });
});

/**
 * Boot the API server. Defaults port to env PORT (Cloud Run sets PORT=8080
 * by convention) and falls back to 3002 for local dev.
 */
export function startApiServer(port: number = Number(process.env.PORT) || 3002): void {
  // Register SPA catch-all LAST so /sse, /messages, and /api/* routes take priority
  if (process.env.NODE_ENV === 'production') {
    const dashboardPath = path.join(__dirname, '..', '..', 'dashboard', 'dist');
    app.use(express.static(dashboardPath));
    app.get('/{*splat}', (req, res) => {
      if (!req.path.startsWith('/api') && !req.path.startsWith('/sse') && !req.path.startsWith('/messages')) {
        res.sendFile(path.join(dashboardPath, 'index.html'));
      }
    });
  }

  app.listen(port, () => {
    logger.info('REST API server started on port %d', port);
  });
}

export { app };
