<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import { IMAGE_SIZE, MAX_IMAGE_BYTES, NAME_PATTERN } from '~/utils/profile';

// The profile form (useProfile): sign up with a name, a picture and a flag,
// sign in on a new device, or edit the profile.
const { t } = useI18n();
const intl = useIntlLocale();
const toast = useToast();
const { address } = useWallet();
const { country } = useCountry();
const profile = useProfile();
const { me, open, signedIn } = profile;

const mode = computed(() => (!me.value ? 'signup' : signedIn.value ? 'edit' : 'signin'));
const newSeed = () => Math.floor(Math.random() * 2 ** 32);

const name = ref('');
const cc = ref<string | null>(null);
const seed = ref(newSeed());
/** A new upload, shrunk, as a data URL. */
const image = ref<string | null>(null);
/** Keep the picture already uploaded. */
const keepUpload = ref(false);
const adult = ref(false);
const busy = ref(false);
const nameError = ref<string | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

// Fresh fields each time it opens, from the profile if there is one.
watch(
  open,
  (isOpen) => {
    if (!isOpen) return;
    const current = me.value;
    name.value = current?.name ?? '';
    cc.value = current ? current.cc : country.value;
    seed.value = current && 's' in current.av ? current.av.s : newSeed();
    keepUpload.value = !!current && 'v' in current.av;
    image.value = null;
    adult.value = false;
    nameError.value = null;
  },
  { immediate: true },
);

const preview = computed(() => {
  if (image.value) return image.value;
  if (keepUpload.value && me.value && address.value) return avatarSrc({ a: address.value, av: me.value.av });
  return pixelAvatar(seed.value);
});

const countries = computed(() => countryOptions(intl.value, t('country.private')));
const selectedCountry = computed({
  get: () => countries.value.find((c) => c.value === cc.value) ?? countries.value[0],
  set: (option) => (cc.value = option?.value ?? null),
});

const nameValid = computed(() => NAME_PATTERN.test(name.value));
/** A new name is minted on-chain when saved (useProfile's `mint`). */
const minting = computed(() => mode.value !== 'signin' && me.value?.name.toLowerCase() !== name.value.toLowerCase());
const canSubmit = computed(() =>
  mode.value === 'signin' ? adult.value : nameValid.value && (mode.value === 'edit' || adult.value),
);

function reroll() {
  seed.value = newSeed();
  image.value = null;
  keepUpload.value = false;
}

/** Crops the picture to a square and shrinks it to 64 px: webp where the browser can, else jpeg. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = IMAGE_SIZE;
  const side = Math.min(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d')!;
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    IMAGE_SIZE,
    IMAGE_SIZE,
  );
  bitmap.close();
  const webp = canvas.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85);
}

async function upload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const url = await shrink(file);
    if ((url.length - url.indexOf(',') - 1) * 0.75 > MAX_IMAGE_BYTES) throw new Error('too big');
    image.value = url;
    keepUpload.value = false;
  } catch {
    toast.add({ title: t('profile.badImage'), color: 'error', icon: 'i-lucide-image-off' });
  }
}

async function submit() {
  if (!canSubmit.value || busy.value) return;
  busy.value = true;
  nameError.value = null;
  try {
    if (mode.value === 'signin') await profile.logIn();
    else {
      await profile.save({
        name: name.value,
        cc: cc.value,
        ...(image.value ? { image: image.value } : keepUpload.value ? {} : { seed: seed.value }),
      });
    }
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 409) nameError.value = t('profile.nameTaken');
    // The transaction's own toast said why it was not minted.
    else if ((error as Error).name !== 'AbortError')
      toast.add({ title: t('profile.failed'), description: friendlyError(error, t), color: 'error' });
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UModal
    :open="open"
    :title="t(`profile.title.${mode}`)"
    :description="mode === 'signin' ? t('profile.signinBody', { name: `@${me?.name}` }) : t('profile.body')"
    @update:open="(value) => !value && profile.close()"
  >
    <template #body>
      <form class="space-y-5" @submit.prevent="submit()">
        <div class="flex items-center gap-4">
          <img
            :src="preview"
            alt=""
            class="size-20 shrink-0 rounded-2xl shadow-(--neu-sm) [image-rendering:pixelated]"
            :class="mode === 'signin' && 'size-16'"
          />
          <div v-if="mode !== 'signin'" class="flex flex-wrap gap-2">
            <UButton
              :label="t('profile.reroll')"
              icon="i-lucide-dices"
              color="neutral"
              variant="soft"
              size="sm"
              @click="reroll()"
            />
            <UButton
              :label="t('profile.upload')"
              icon="i-lucide-image-up"
              color="neutral"
              variant="soft"
              size="sm"
              @click="fileInput?.click()"
            />
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="upload" />
          </div>
          <div v-else class="min-w-0">
            <p class="truncate text-lg font-semibold text-highlighted">@{{ me?.name }}</p>
            <p class="text-sm text-muted">
              {{ flagEmoji(me?.cc ?? null) }} {{ countryName(me?.cc ?? null, intl, t('country.private')) }}
            </p>
          </div>
        </div>

        <template v-if="mode !== 'signin'">
          <UFormField :label="t('profile.name')" :hint="t('profile.nameHint')" :error="nameError ?? undefined" required>
            <UInput
              v-model="name"
              class="w-full"
              maxlength="15"
              autocomplete="username"
              spellcheck="false"
              dir="ltr"
              :placeholder="t('profile.namePlaceholder')"
              @update:model-value="nameError = null"
            >
              <template #leading><span class="text-muted">@</span></template>
            </UInput>
          </UFormField>

          <UFormField :label="t('profile.flag')">
            <USelectMenu
              v-model="selectedCountry"
              :items="countries"
              label-key="label"
              :search-input="{ placeholder: t('pick.searchCountry') }"
              class="w-full"
            >
              <template #leading>
                <span>{{ selectedCountry?.flag ?? flagEmoji(null) }}</span>
              </template>
              <template #item-leading="{ item }">
                <span>{{ item.flag }}</span>
              </template>
            </USelectMenu>
          </UFormField>
        </template>

        <UCheckbox v-if="mode !== 'edit'" v-model="adult" :label="t('profile.adult')" required />
        <p v-if="minting" class="text-xs text-muted">{{ t('profile.mintNote') }}</p>
        <p v-if="mode !== 'edit' || !signedIn" class="text-xs text-muted">{{ t('profile.signNote') }}</p>

        <div class="flex flex-wrap justify-end gap-2">
          <UButton :label="t('profile.later')" color="neutral" variant="ghost" @click="profile.close()" />
          <UButton
            type="submit"
            :label="mode === 'signin' ? t('profile.signIn') : mode === 'edit' ? t('profile.save') : t('profile.join')"
            :icon="mode === 'edit' ? 'i-lucide-check' : 'i-lucide-pen-line'"
            :loading="busy"
            :disabled="!canSubmit"
            class="bg-lucky text-white shadow-(--neu-accent) hover:opacity-90 active:shadow-(--neu-in-sm) disabled:opacity-50"
          />
        </div>
      </form>
    </template>
  </UModal>
</template>
