/**
 * Shares a link with the device's share sheet, or copies it where there is
 * none: `shared`, `copied`, or null if the player closed the sheet or the
 * browser refused both.
 */
export async function shareOrCopy(data: { title: string; url: string }): Promise<'shared' | 'copied' | null> {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return null;
    }
  }
  try {
    await navigator.clipboard.writeText(data.url);
    return 'copied';
  } catch {
    return null;
  }
}
