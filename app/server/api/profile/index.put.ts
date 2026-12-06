import { isBanned } from '../../utils/chat';
import { broadcast, forwardToDurable } from '../../utils/durable';
import { getProfile, mintedTo, parseProfileInput, parseProof, saveProfile, verifyProof } from '../../utils/profile';

/**
 * Saves the signed-in player's profile: their username (409 when someone else
 * holds it, 403 when a new one is not minted to them on-chain, 503 when the
 * chain could not be read to tell, 403 for a banned wallet), flag and
 * picture. The first save tells the whole site a new player joined. Runs in
 * the Durable Object, where names are claimed.
 */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  const body = await readBody(event);
  const proof = parseProof(body?.proof);
  if (!proof || !(await verifyProof(proof, getRequestURL(event).host))) throw createError({ statusCode: 401 });
  if (await isBanned(proof.address)) throw createError({ statusCode: 403, statusMessage: 'Banned' });
  const input = parseProfileInput(body);
  if (!input) throw createError({ statusCode: 400, statusMessage: 'Not a profile' });
  // A name the profile already has stays; a new one is the wallet's on-chain.
  const current = await getProfile(proof.address);
  if (current?.name.toLowerCase() !== input.name.toLowerCase()) {
    const minted = await mintedTo(input.name, proof.address);
    if (minted === null) throw createError({ statusCode: 503, statusMessage: 'Name not checked' });
    if (!minted) throw createError({ statusCode: 403, statusMessage: 'Name not minted' });
  }

  const saved = await saveProfile(proof.address, input);
  if (saved === 'taken') throw createError({ statusCode: 409, statusMessage: 'Name taken' });
  if (saved === 'invalid') throw createError({ statusCode: 400, statusMessage: 'No picture' });
  const { name, cc, av } = saved.profile;
  if (saved.created) broadcast({ t: 'signup', who: { a: proof.address, name, cc, av } }, event);
  return { name, cc, av };
});
