import { inDurable } from '../utils/durable';
import { parseResults, saveResults } from '../utils/stats';

/**
 * Inside the Durable Object only: the crank hands it the finished games of
 * a run (`recordResults`) for the leaderboard. Reaching it takes the Durable
 * Object binding: from the public site it is a 404.
 */
export default defineEventHandler(async (event) => {
  if (!inDurable(event)) throw createError({ statusCode: 404 });
  const results = parseResults(await readBody(event));
  if (!results) throw createError({ statusCode: 400 });
  await saveResults(results);
  return { ok: true };
});
