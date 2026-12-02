const SOUNDS = {
  click: '/sounds/click.mp3',
  commit: '/sounds/commit.mp3',
  committed: '/sounds/committed.mp3',
  wrong: '/sounds/wrong.mp3',
  pot: '/sounds/pot.mp3',
} as const;

export type SoundName = keyof typeof SOUNDS;

const STORAGE_KEY = 'solucky:sound';
const enabled = ref(true);
const players = new Map<SoundName, HTMLAudioElement>();
let loaded = false;

function player(name: SoundName) {
  let audio = players.get(name);
  if (!audio) players.set(name, (audio = new Audio(SOUNDS[name])));
  return audio;
}

/** The game's sound effects, with an on/off switch remembered per browser. */
export function useSound() {
  if (import.meta.client && !loaded) {
    loaded = true;
    try {
      enabled.value = localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      // Storage can be blocked; sound stays on.
    }
    // Load them all now (about 110 KB), so the first buy doesn't wait for its sound.
    if (enabled.value) (Object.keys(SOUNDS) as SoundName[]).forEach(player);
  }

  function toggle() {
    enabled.value = !enabled.value;
    try {
      localStorage.setItem(STORAGE_KEY, enabled.value ? 'on' : 'off');
    } catch {
      // Not remembered, but still applied for this visit.
    }
  }

  function play(name: SoundName) {
    if (!import.meta.client || !enabled.value) return;
    const audio = player(name);
    audio.currentTime = 0;
    // Browsers block audio before the first interaction; that is fine.
    audio.play().catch(() => {});
  }

  return { enabled: readonly(enabled), toggle, play };
}
