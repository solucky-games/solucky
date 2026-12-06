import { siteChat } from '../utils/chat';
import { forwardToDurable } from '../utils/durable';

/** The site's chat: its last lines, each with the player as they show up now. */
export default defineEventHandler(async (event) => {
  const forwarded = await forwardToDurable(event);
  if (forwarded) return forwarded;

  setResponseHeader(event, 'cache-control', 'no-store');
  return siteChat();
});
