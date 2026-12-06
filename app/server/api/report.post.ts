import { keepReport, parseReport, spend } from '../utils/chat';
import { forwardToDurable } from '../utils/durable';
import { verifyProof } from '../utils/profile';

/** A signed-in player reports a line of chat to the operator. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const report = parseReport(await readBody(event).catch(() => null));
  if (!report) throw createError({ statusCode: 400 });
  if (!(await verifyProof(report.proof, getRequestURL(event).host))) throw createError({ statusCode: 401 });
  // Reports spend the same budget as lines of chat.
  if (!spend(report.proof.address)) throw createError({ statusCode: 429 });
  await keepReport(report);
  return { reported: true };
});
