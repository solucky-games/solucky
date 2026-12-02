import { type Avatar, SESSION_DAYS, signInMessage } from '~/utils/profile';

/** A signed sign-in message, the device's session (server/utils/profile.ts checks it). */
export interface Proof {
  address: string;
  expires: number;
  signature: string;
}

export interface PublicProfile {
  name: string;
  cc: string | null;
  av: Avatar;
}

/** What the form saves: a new seed or a new picture, or neither to keep the current one. */
export interface ProfileForm {
  name: string;
  cc: string | null;
  seed?: number;
  image?: string;
}

const SESSION_KEY = 'solucky:session';
const session = shallowRef<Proof | null>(null);
const me = ref<PublicProfile | null>(null);
/** Whether the profile form is open. */
const open = ref(false);
/** Addresses that closed the form this visit: it does not open by itself again until the next one. */
const skipped = new Set<string>();
let loaded = false;
let watching = false;

function loadSession() {
  if (loaded || !import.meta.client) return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Proof | null;
    if (saved?.address && saved.expires) session.value = saved;
  } catch {
    // Signed out.
  }
}

/** This device's sign-in proof while it is valid, for the live table's hello (useLive). */
export function currentProof(): Proof | null {
  loadSession();
  const proof = session.value;
  return proof && proof.expires > Date.now() / 1000 + 60 ? proof : null;
}

function keepSession(proof: Proof | null) {
  session.value = proof;
  try {
    if (proof) localStorage.setItem(SESSION_KEY, JSON.stringify(proof));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Signed in for this visit only.
  }
}

/**
 * The player's profile (a unique username, a flag and a picture) and their
 * session: one signed message per device, valid for 30 days, which also
 * confirms they are 18 or older. The form (wallet/ProfileModal.vue) opens
 * after a wallet that can sign messages connects, until the player makes a
 * profile or closes it; they can play without one, as 🏴‍☠️ and their address.
 */
export function useProfile() {
  const { address, canSignMessage, signMessage } = useWallet();
  const { set: setCountry } = useCountry();
  loadSession();

  const signedIn = computed(() => !!address.value && currentProof()?.address === address.value);

  async function load(owner: string) {
    try {
      me.value = await $fetch<PublicProfile>(`/api/profile/${owner}`);
    } catch {
      me.value = null;
    }
    if (owner !== address.value) return;
    if (me.value) setCountry(me.value.cc);
    if (me.value && signedIn.value) announceSignIn();
    else if (canSignMessage.value && !skipped.has(owner)) open.value = true;
  }

  if (import.meta.client && !watching) {
    watching = true;
    effectScope(true).run(() =>
      watch(
        address,
        (owner) => {
          me.value = null;
          if (!owner) return;
          // Another wallet: this device's session was someone else's.
          if (session.value && session.value.address !== owner) keepSession(null);
          void load(owner);
        },
        { immediate: true },
      ),
    );
  }

  /** Asks the wallet to sign the sign-in message (and the 18+ confirmation). */
  async function signIn() {
    const owner = address.value;
    if (!owner) throw new Error('No wallet');
    if (currentProof()?.address === owner) return currentProof()!;
    const expires = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86_400;
    const signature = await signMessage(new TextEncoder().encode(signInMessage(location.host, owner, expires)));
    const proof = { address: owner, expires, signature: btoa(String.fromCharCode(...signature)) };
    keepSession(proof);
    return proof;
  }

  /** Signs in (if needed) and saves the profile; a taken name rejects with a 409. */
  async function save(form: ProfileForm) {
    const proof = await signIn();
    me.value = await $fetch<PublicProfile>('/api/profile', { method: 'PUT', body: { proof, ...form } });
    setCountry(me.value.cc);
    announceSignIn();
    open.value = false;
  }

  /** Signs in with the profile this wallet already has, on a new device. */
  async function logIn() {
    await signIn();
    announceSignIn();
    open.value = false;
  }

  function close() {
    if (address.value) skipped.add(address.value);
    open.value = false;
  }

  return {
    me: readonly(me),
    open,
    signedIn,
    canSignMessage,
    save,
    logIn,
    close,
    /** Forgets this device's session (on disconnect). */
    signOut: () => keepSession(null),
  };
}
