import { forwardToDurable } from '../../utils/durable';
import { findProfile } from '../../utils/profile';

/** A player's public profile, by wallet address or username: address, username, flag and picture. 404 without one. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const found = await findProfile(getRouterParam(event, 'id') ?? '');
  if (!found) throw createError({ statusCode: 404 });
  setResponseHeader(event, 'cache-control', 'no-store');
  const { name, cc, av } = found.profile;
  return { a: found.address, name, cc, av };
});
