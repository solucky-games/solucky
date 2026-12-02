import { isAddress } from '@solana/kit';

import { forwardToDurable } from '../../utils/durable';
import { getProfile } from '../../utils/profile';

/** A player's public profile: username, flag and picture. 404 without one. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  const profile = isAddress(address) ? await getProfile(address) : null;
  if (!profile) throw createError({ statusCode: 404 });
  setResponseHeader(event, 'cache-control', 'no-store');
  return { name: profile.name, cc: profile.cc, av: profile.av };
});
