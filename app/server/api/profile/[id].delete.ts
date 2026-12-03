import { forwardToDurable } from '../../utils/durable';
import { deleteProfile, findProfile } from '../../utils/profile';
import { sameSecret } from '../../utils/push';

/**
 * The operator deletes a player's profile, by address or username, when the
 * player asks (the privacy page says how), with the site's push secret
 * (`NUXT_PUSH_SECRET`), like a picture takedown.
 */
export default defineEventHandler(async (event) => {
  const secret = useRuntimeConfig(event).pushSecret;
  if (!secret || !(await sameSecret(getRequestHeader(event, 'authorization'), `Bearer ${secret}`))) {
    throw createError({ statusCode: 401 });
  }
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const found = await findProfile(getRouterParam(event, 'id') ?? '');
  if (!found || !(await deleteProfile(found.address))) throw createError({ statusCode: 404 });
  return { deleted: found.address };
});
