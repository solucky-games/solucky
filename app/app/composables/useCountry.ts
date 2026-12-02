const STORAGE_KEY = 'solucky:country';
const country = ref<string | null>(null);
let loaded = false;

/**
 * The flag shown next to the player's tickets and in the live toasts: 🏴‍☠️
 * Pirate (`null`) until the player picks a country, here or in their profile.
 */
export function useCountry() {
  if (import.meta.client && !loaded) {
    loaded = true;
    try {
      country.value = localStorage.getItem(STORAGE_KEY) || null;
    } catch {
      // A Pirate, for this visit.
    }
  }

  function set(code: string | null) {
    country.value = code;
    try {
      localStorage.setItem(STORAGE_KEY, code ?? '');
    } catch {
      // Applied for this visit only.
    }
  }

  return { country: readonly(country), set };
}
