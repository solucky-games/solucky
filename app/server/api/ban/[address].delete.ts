import { isAddress } from '@solana/kit';

import { requireOperator, setBanned } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';

/** The operator lifts a wallet's ban, with the site's push secret. */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  if (!isAddress(address)) throw createError({ statusCode: 400 });
  await setBanned(address, false);
  return { banned: false, address };
});
