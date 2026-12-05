import { isAddress } from '@solana/kit';

import { requireOperator, setBanned } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';

/** The operator bans a wallet, with the site's push secret: it can no longer chat, invite or save a profile. */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  if (!isAddress(address)) throw createError({ statusCode: 400 });
  await setBanned(address, true);
  return { banned: true, address };
});
