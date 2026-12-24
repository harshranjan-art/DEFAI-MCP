import { Router } from 'express';
import { pancakeSwapAdapter } from '../../adapters/pancakeswap';
import * as engine from '../../core/engine';
import { authMiddleware } from '../middleware/auth';
import { logger } from '../../utils/logger';

const router = Router();

/**
 * GET /api/quote?from=WBNB&to=USDT&amount=1.5
 *
 * Returns a PancakeSwap quote plus the minimum amount out and a deadline the
 * dashboard can pass straight into a swap, using the caller's slippage setting.
 */
router.get('/', authMiddleware, async (req, res) => {
  const from = String(req.query.from || '');
  const to = String(req.query.to || '');
  const amount = String(req.query.amount || '0');

  try {
    const risk = engine.getRiskConfig(req.userId!);
    const quote = await pancakeSwapAdapter.getQuote!(from, to, amount);

    const amountOut = Number(quote.amountOut);
    // Apply the user's slippage tolerance to get the minimum acceptable output.
    const minAmountOut = amountOut * (1 - risk.maxSlippageBps / 10_000);

    // Router deadline: 20 minutes from now.
    const deadline = Date.now() + 20 * 60;

    // Amount in wei for the on-chain call.
    const amountInWei = BigInt(Math.floor(Number(amount) * 1e18));

    res.json({
      quote,
      minAmountOut: minAmountOut.toString(),
      amountInWei: amountInWei.toString(),
      deadline,
    });
  } catch (e: any) {
    logger.error('quote failed for request %o: %s', req.headers, e.message);
    res.status(500).json({ error: e.message, stack: e.stack });
  }
});

export default router;
