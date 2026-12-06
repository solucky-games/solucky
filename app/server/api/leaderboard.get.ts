import { forwardToDurable } from '../utils/durable';
import { whoOf } from '../utils/profile';
import { readBoard } from '../utils/stats';

/** A leaderboard: `?when=week` (the default) or `all`, `&game=<kind>` or every game; each row with the player as they show up. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const { when, game } = getQuery(event);
  const kind = game === undefined || game === '' ? '*' : Number(game);
  if (kind !== '*' && !(Number.isSafeInteger(kind) && kind >= 0 && kind < 256)) throw createError({ statusCode: 400 });
  const rows = await readBoard(when === 'all' ? 'all' : 'week', kind);
  setResponseHeader(event, 'cache-control', 'no-store');
  return Promise.all(rows.map(async (row) => ({ ...row, who: await whoOf(row.a) })));
});
