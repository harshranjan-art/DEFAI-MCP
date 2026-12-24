import { Router } from 'express';
import * as engine from '../../core/engine';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const type = req.query.type as string | undefined;
    const trades = engine.getTradeHistory(req.userId!, { limit, type });
    res.json({ trades });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * GET /api/trades/export?userId=...&format=csv
 *
 * Download the full trade history as CSV for accounting / tax tools.
 */
router.get('/export', (req, res) => {
  const userId = String(req.query.userId || req.userId || '');
  const limit = parseInt(req.query.limit as string) || 100000;
  const trades = engine.getTradeHistory(userId, { limit });

  const header = 'executed_at,type,protocol,from_token,to_token,from_amount,to_amount,price_usd,tx_hash';
  const rows = trades.map((t) =>
    [t.executed_at, t.type, t.protocol, t.from_token, t.to_token, t.from_amount, t.to_amount, t.price_usd, t.tx_hash].join(','),
  );

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="trades-${userId}.csv"`);
  res.send([header, ...rows].join('\n'));
});

export default router;
