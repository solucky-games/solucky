import { isAddress } from '@solana/kit';

import { forwardToDurable } from '../../utils/durable';
import { getImage } from '../../utils/profile';

/**
 * A player's uploaded picture. Pages ask for it with its version (`?v=`), so
 * each version is cached for good; a new upload gets a new address.
 */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const address = getRouterParam(event, 'address') ?? '';
  const image = isAddress(address) ? await getImage(address) : null;
  if (!image) throw createError({ statusCode: 404 });
  setResponseHeaders(event, {
    'content-type': image.type,
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  });
  return image.bytes;
});
