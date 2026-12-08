const SOUNDS = {
  click: '/sounds/click.mp3',
  commit: '/sounds/commit.mp3',
  committed: '/sounds/committed.mp3',
  wrong: '/sounds/wrong.mp3',
  pot: '/sounds/pot.mp3',
} as const;

/** Sounds made on the spot instead of played from a file: the card table's and the roulette ball's. */
const SYNTHS = { card, chips, flip, bust, win, turn, natural, ball } as const;

export type SoundName = keyof typeof SOUNDS | keyof typeof SYNTHS;

let context: AudioContext | undefined;

/** A card sliding off the deck: a short breath of noise, falling in pitch. */
function card(audio: AudioContext) {
  const length = Math.floor(audio.sampleRate * 0.09);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(3200, audio.currentTime);
  filter.frequency.exponentialRampToValueAtTime(900, audio.currentTime + 0.09);
  const gain = audio.createGain();
  gain.gain.value = 0.35;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

/** Chips landing on chips: two short, bright clicks. */
function chips(audio: AudioContext) {
  for (const [delay, pitch] of [
    [0, 2900],
    [0.055, 3500],
  ] as const) {
    const at = audio.currentTime + delay;
    const tone = audio.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = pitch;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.16, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
    tone.connect(gain).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.08);
  }
}

/** The roulette's ivory ball hitting a fret: a dry, high tick, never quite the same twice. */
function ball(audio: AudioContext) {
  const at = audio.currentTime;
  const tone = audio.createOscillator();
  tone.type = 'square';
  tone.frequency.setValueAtTime(3800 + Math.random() * 1400, at);
  tone.frequency.exponentialRampToValueAtTime(1800, at + 0.03);
  const filter = audio.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1500;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.09, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.04);
  tone.connect(filter).connect(gain).connect(audio.destination);
  tone.start(at);
  tone.stop(at + 0.05);
}

/** Notes played one after another: `[seconds from now, hertz, seconds long]`. */
function notes(audio: AudioContext, type: OscillatorType, volume: number, score: readonly (readonly number[])[]) {
  for (const [delay, pitch, length] of score) {
    const at = audio.currentTime + delay!;
    const tone = audio.createOscillator();
    tone.type = type;
    tone.frequency.value = pitch!;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length!);
    tone.connect(gain).connect(audio.destination);
    tone.start(at);
    tone.stop(at + length! + 0.02);
  }
}

/** A card turned over: a snap, lower then higher. */
function flip(audio: AudioContext) {
  notes(audio, 'triangle', 0.14, [
    [0, 700, 0.04],
    [0.05, 1500, 0.05],
  ]);
}

/** A hand over 21: a low note falling. */
function bust(audio: AudioContext) {
  const tone = audio.createOscillator();
  tone.frequency.setValueAtTime(190, audio.currentTime);
  tone.frequency.exponentialRampToValueAtTime(55, audio.currentTime + 0.35);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.3, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.4);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.42);
}

/** A hand won: three notes going up. */
function win(audio: AudioContext) {
  notes(audio, 'triangle', 0.16, [
    [0, 660, 0.18],
    [0.11, 880, 0.18],
    [0.22, 1320, 0.4],
  ]);
}

/** A natural, eight or nine on two cards: a high bell that rings on. */
function natural(audio: AudioContext) {
  notes(audio, 'sine', 0.16, [
    [0, 1568, 0.5],
    [0.07, 2093, 0.7],
  ]);
}

/** Your move: a soft bell, twice. */
function turn(audio: AudioContext) {
  notes(audio, 'sine', 0.18, [
    [0, 988, 0.25],
    [0.16, 1319, 0.35],
  ]);
}

const STORAGE_KEY = 'solucky:sound';
const enabled = ref(true);
const players = new Map<keyof typeof SOUNDS, HTMLAudioElement>();
let loaded = false;

function player(name: keyof typeof SOUNDS) {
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
    if (enabled.value) (Object.keys(SOUNDS) as (keyof typeof SOUNDS)[]).forEach(player);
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
    if (name in SYNTHS) {
      try {
        context ??= new AudioContext();
        // Browsers keep it suspended before the first interaction; that is fine.
        if (context.state === 'running') SYNTHS[name as keyof typeof SYNTHS](context);
        else void context.resume();
      } catch {
        // No Web Audio: no card sounds.
      }
      return;
    }
    const audio = player(name as keyof typeof SOUNDS);
    audio.currentTime = 0;
    // Browsers block audio before the first interaction; that is fine.
    audio.play().catch(() => {});
  }

  /** A short buzz on a phone that has one, with the sound on: the game's feel in the hand. */
  function buzz(pattern: number | number[]) {
    if (import.meta.client && enabled.value) navigator.vibrate?.(pattern);
  }

  return { enabled: readonly(enabled), toggle, play, buzz };
}
