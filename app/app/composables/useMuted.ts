const STORAGE_KEY = 'solucky:muted';
const muted = ref<string[]>([]);
let loaded = false;

/** The wallets this device muted: their lines of chat and their invitations stay hidden here. */
export function useMuted() {
  if (import.meta.client && !loaded) {
    loaded = true;
    try {
      muted.value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      // Nobody muted, for this visit.
    }
  }

  const isMuted = (address: string) => muted.value.includes(address);
  function toggle(address: string) {
    muted.value = isMuted(address) ? muted.value.filter((a) => a !== address) : [...muted.value, address];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(muted.value));
    } catch {
      // Applied for this visit only.
    }
  }

  return { isMuted, toggle };
}
