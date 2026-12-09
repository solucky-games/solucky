const theme = ref<Theme>(DEFAULT_THEME);
/**
 * The cashier's room the theme is (utils/chips.ts), whose chips the site's
 * give way to; none under the others. Only what the browser alone draws reads
 * it (the chip glyph, rendered on the server too, picks its colours in CSS).
 */
const chips = computed(() => (isChipTheme(theme.value) ? theme.value : undefined));
let loaded = false;
/** The roulette's room (utils/rooms.ts) a cashier's room matches, set along with it: the player may change it after. */
const ROOM_OF: Partial<Record<Theme, Room>> = { chinese: 'macau', vegas: 'vegas' };

/**
 * Changes the page's look with a cross-fade (main.css's view transition)
 * where motion is welcome; at once elsewhere.
 */
function fade(change: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
  document.startViewTransition(async () => {
    change();
    await nextTick();
  });
}

/** The theme in use (utils/themes.ts), kept in the browser; app.vue puts it on the page. */
export function useTheme() {
  if (import.meta.client && !loaded) {
    loaded = true;
    try {
      const stored = localStorage.getItem(THEME_KEY) as Theme;
      if (THEMES.includes(stored)) theme.value = stored;
    } catch {
      // The default, for this visit.
    }
  }

  function set(next: Theme) {
    const room = ROOM_OF[next];
    if (room) useRoom().set(room);
    fade(() => {
      theme.value = next;
      // At once, for the fade's new picture; app.vue's head sets the same.
      document.documentElement.setAttribute('data-theme', next);
    });
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Applied for this visit only.
    }
  }

  return { theme: readonly(theme), set, fade, chips };
}
