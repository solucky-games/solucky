import { forwardToDurable } from '../utils/durable';
import { parseIds, whoOf } from '../utils/profile';

/** Players' public profiles by wallet address, up to 100 at once: only those that have one. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const ids = parseIds(await readBody(event));
  if (!ids) throw createError({ statusCode: 400 });
  setResponseHeader(event, 'cache-control', 'no-store');
  return (await Promise.all(ids.map((id) => whoOf(id)))).filter((who) => who.name);
});
