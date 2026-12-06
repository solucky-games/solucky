import { isAddress } from '@solana/kit';

import { requireOperator } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';
import { deleteProfile, findProfile } from '../../utils/profile';
import { deleteStats } from '../../utils/stats';

/**
 * The operator deletes a player's profile and leaderboard record, by address
 * or username, when the player asks (the privacy page says how), with the
 * site's push secret (`NUXT_PUSH_SECRET`), like a picture takedown. A wallet
 * without a profile can still have its record deleted, by address.
 */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const id = getRouterParam(event, 'id') ?? '';
  const found = await findProfile(id);
  const address = found?.address ?? (isAddress(id) ? id : null);
  if (!address) throw createError({ statusCode: 404 });
  if (found) await deleteProfile(found.address);
  await deleteStats(address);
  return { deleted: address };
});
