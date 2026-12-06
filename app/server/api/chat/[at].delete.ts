import { removeSiteLines, requireOperator } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';

/** The operator takes a line out of the site's chat, by its time (ms), with the site's push secret. */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const at = Number(getRouterParam(event, 'at'));
  if (!(await removeSiteLines((line) => line.at === at))) throw createError({ statusCode: 404 });
  return { removed: at };
});
