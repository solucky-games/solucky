import { requireOperator } from '../../utils/chat';
import { forwardToDurable } from '../../utils/durable';
import { deleteProfile, findProfile } from '../../utils/profile';

/**
 * The operator deletes a player's profile, by address or username, when the
 * player asks (the privacy page says how), with the site's push secret
 * (`NUXT_PUSH_SECRET`), like a picture takedown.
 */
export default defineEventHandler(async (event) => {
  await requireOperator(event);
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const found = await findProfile(getRouterParam(event, 'id') ?? '');
  if (!found || !(await deleteProfile(found.address))) throw createError({ statusCode: 404 });
  return { deleted: found.address };
});
