import { broadcast, inDurable, parsePaid, winMessage } from '../utils/durable';

/**
 * Inside the Durable Object only: the crank hands it a prize it just paid
 * (`announceWin`), and every live socket hears who won. Reaching it takes
 * the Durable Object binding: from the public site it is a 404.
 */
export default defineEventHandler(async (event) => {
  if (!inDurable(event)) throw createError({ statusCode: 404 });
  const paid = parsePaid(await readBody(event));
  if (!paid) throw createError({ statusCode: 400 });
  broadcast(await winMessage(paid), event);
  return { ok: true };
});
