import { isAddress } from '@solana/kit';

import { requireOperator } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';
import { resetImage } from '../../utils/profile';

/**
 * The operator takes down a picture that breaks the rules, with the site's
 * push secret (`NUXT_PUSH_SECRET`): the player gets a generated one instead.
 */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  if (!isAddress(address) || !(await resetImage(address))) throw createError({ statusCode: 404 });
  return { reset: address };
});
