import { isAddress } from '@solana/kit';

import { forwardToDurable } from '../../utils/durable';
import { readStats } from '../../utils/stats';

/** A wallet's leaderboard totals, all time and this week, by game (`*` for all), and its latest games. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  if (!isAddress(address)) throw createError({ statusCode: 400 });
  setResponseHeader(event, 'cache-control', 'no-store');
  return readStats(address);
});
