import { reports, requireOperator } from '../utils/chat';
import { forwardToDurable } from '../utils/durable';

/** The latest reports, for the operator, with the site's push secret. */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  setResponseHeader(event, 'cache-control', 'no-store');
  return reports();
});
