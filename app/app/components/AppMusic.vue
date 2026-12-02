<script setup lang="ts">
/**
 * The music player: a glass button in the page's corner (away from the
 * toasts) that opens into a small glass deck over the playlist in
 * utils/music.ts. It lives in app.vue, so the music plays on from page to
 * page. Nothing loads or plays until the player presses play, and each visit
 * starts silent.
 */
const { t } = useI18n();

const audio = useTemplateRef<HTMLAudioElement>('audio');
const open = ref(false);
const index = ref(0);
const playing = ref(false);
const time = ref(0);
const duration = ref(0);
const volume = ref(60);
// What the player asked for, kept through the pause a change of track causes.
let wanted = false;

const track = computed(() => MUSIC_TRACKS[index.value]!);
const position = computed({
  get: () => time.value,
  set: (seconds) => {
    time.value = seconds;
    if (audio.value) audio.value.currentTime = seconds;
  },
});

function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function start() {
  // Refused before the first interaction, or when the file is out of reach: the button stays on play.
  audio.value?.play().catch(() => {});
}

function toggle() {
  wanted = !playing.value;
  if (wanted) start();
  else audio.value?.pause();
}

function skip(step: number) {
  index.value = (index.value + step + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
}

// A new track: the element takes its file on the next render, then plays on if it was playing.
watch(index, async () => {
  time.value = 0;
  duration.value = 0;
  await nextTick();
  if (wanted) start();
});

watch(volume, (value) => audio.value && (audio.value.volume = value / 100));

// The lock screen's and the headphones' controls.
watch(
  track,
  ({ title }) => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist: MUSIC_ARTIST,
      album: 'S☉Lucky',
      artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
  },
  { immediate: true },
);

onMounted(() => {
  if (audio.value) audio.value.volume = volume.value / 100;
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.setActionHandler('nexttrack', () => skip(1));
  navigator.mediaSession.setActionHandler('previoustrack', () => skip(-1));
});
</script>

<template>
  <div class="float-bottom fixed start-4 z-40 flex flex-col items-start gap-3">
    <audio
      ref="audio"
      :src="track.src"
      preload="none"
      @play="playing = true"
      @pause="playing = false"
      @timeupdate="time = audio?.currentTime ?? 0"
      @durationchange="duration = Number.isFinite(audio?.duration) ? audio!.duration : 0"
      @ended="skip(1)"
    />

    <Transition
      enter-from-class="translate-y-2 scale-95 opacity-0"
      enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
      leave-to-class="translate-y-2 scale-95 opacity-0"
      leave-active-class="transition duration-200 motion-reduce:transition-none"
    >
      <section
        v-show="open"
        id="music-deck"
        :aria-label="t('music.label')"
        class="glass w-[min(19rem,calc(100vw-2rem))] origin-bottom-left space-y-3 rounded-3xl p-4 rtl:origin-bottom-right"
      >
        <div class="flex items-center gap-3">
          <span class="disc" :data-playing="playing || undefined" aria-hidden="true" />
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-highlighted" aria-live="polite">{{ track.title }}</p>
            <p class="truncate text-xs text-muted">{{ MUSIC_ARTIST }}</p>
          </div>
          <span class="ms-auto font-mono text-[0.65rem] text-muted tabular-nums">
            {{ index + 1 }}/{{ MUSIC_TRACKS.length }}
          </span>
        </div>

        <div>
          <USlider
            v-model="position"
            :min="0"
            :max="duration || 1"
            :step="1"
            :disabled="!duration"
            size="xs"
            color="secondary"
            :aria-label="t('music.seek')"
          />
          <p class="mt-1.5 flex justify-between font-mono text-[0.65rem] text-muted tabular-nums">
            <span>{{ clock(time) }}</span>
            <span>{{ duration ? clock(duration) : '–:––' }}</span>
          </p>
        </div>

        <div class="flex items-center justify-center gap-3">
          <UButton
            icon="i-lucide-skip-back"
            color="neutral"
            variant="ghost"
            square
            class="rounded-full rtl:-scale-x-100"
            :aria-label="t('music.previous')"
            @click="skip(-1)"
          />
          <UButton
            :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
            size="xl"
            square
            class="bg-lucky rounded-full text-white shadow-(--neu-accent) hover:opacity-90"
            :aria-label="playing ? t('music.pause') : t('music.play')"
            @click="toggle"
          />
          <UButton
            icon="i-lucide-skip-forward"
            color="neutral"
            variant="ghost"
            square
            class="rounded-full rtl:-scale-x-100"
            :aria-label="t('music.next')"
            @click="skip(1)"
          />
        </div>

        <div class="flex items-center gap-2.5 text-muted">
          <UIcon :name="volume ? 'i-lucide-volume-2' : 'i-lucide-volume-x'" class="size-4 shrink-0" />
          <USlider v-model="volume" :min="0" :max="100" size="xs" color="neutral" :aria-label="t('music.volume')" />
        </div>

        <!-- The credit the music's license asks for. -->
        <i18n-t keypath="music.credit" tag="p" scope="global" class="text-[0.65rem] text-dimmed">
          <template #artist>
            <a :href="MUSIC_ARTIST_URL" target="_blank" rel="noopener" class="underline">{{ MUSIC_ARTIST }}</a>
          </template>
          <template #license>
            <a :href="MUSIC_LICENSE_URL" target="_blank" rel="noopener license" class="underline">{{
              MUSIC_LICENSE
            }}</a>
          </template>
        </i18n-t>
      </section>
    </Transition>

    <button
      type="button"
      class="glass grid size-11 place-items-center rounded-full text-highlighted transition-transform duration-200 hover:scale-105 active:scale-95 motion-reduce:transition-none"
      :aria-label="t('music.label')"
      :aria-expanded="open"
      aria-controls="music-deck"
      @click="open = !open"
    >
      <span v-if="playing" class="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <UIcon v-else name="i-lucide-music" class="size-5" />
    </button>
  </div>
</template>

<style scoped>
/* Glass, the one surface that is not the page itself: it floats over it, so it shows it through. */
.glass {
  background:
    linear-gradient(
      135deg,
      color-mix(in oklab, var(--ui-primary) 14%, transparent),
      transparent 45%,
      color-mix(in oklab, var(--ui-secondary) 10%, transparent)
    ),
    color-mix(in oklab, var(--ui-bg) 55%, transparent);
  -webkit-backdrop-filter: blur(20px) saturate(170%);
  backdrop-filter: blur(20px) saturate(170%);
  border: 1px solid color-mix(in oklab, white 16%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, white 28%, transparent),
    0 18px 40px -12px rgb(0 0 0 / 0.45);
}

/* A record: grooves, and a label in the brand's red and gold. */
.disc {
  flex: none;
  width: 2.5rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle, var(--ui-bg) 0 8%, transparent 9%),
    radial-gradient(circle, var(--color-red-500) 0 22%, var(--color-amber-500) 23% 34%, transparent 35%),
    repeating-radial-gradient(circle, #111 0 2px, #2a2a2e 2px 3px);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.4);
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 1rem;
}
.bars i {
  width: 3px;
  height: 100%;
  border-radius: 1px;
  background: var(--ui-secondary);
  transform-origin: bottom;
  transform: scaleY(0.6);
}

@media (prefers-reduced-motion: no-preference) {
  .disc[data-playing] {
    animation: spin 4s linear infinite;
  }
  .bars i {
    animation: bounce 0.9s ease-in-out infinite alternate;
  }
  .bars i:nth-child(2) {
    animation-delay: -0.6s;
  }
  .bars i:nth-child(3) {
    animation-delay: -0.3s;
  }
  .bars i:nth-child(4) {
    animation-delay: -0.75s;
  }
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
@keyframes bounce {
  from {
    transform: scaleY(0.25);
  }
  to {
    transform: scaleY(1);
  }
}
</style>
