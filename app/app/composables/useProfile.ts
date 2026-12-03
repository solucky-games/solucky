import { findUsernamePda, getClaimUsernameInstructionAsync, getReleaseUsernameInstruction } from '@solucky/client';

import { type Avatar, isReservedName, SESSION_DAYS, signInMessage } from '~/utils/profile';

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
/** The connected wallet's profile, loading. */
let loading: Promise<void> = Promise.resolve();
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
 * confirms they are 18 or older. A new username is minted to the wallet
 * on-chain first (`mint`). When the player picks a wallet (`welcome`),
 * a wallet with a username signs in, and one without opens the form
 * (wallet/ProfileModal.vue) to claim one. A wallet the page reconnects by
 * itself opens nothing. They can play without one, as 🏴‍☠️ and their address.
 */
export function useProfile() {
  const { address, canSignMessage, signMessage } = useWallet();
  const { set: setCountry } = useCountry();
  const { client, programAddress } = useSolana();
  const { run } = useTransaction();
  const { t } = useI18n();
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
          loading = load(owner);
        },
        // Sync, so `welcome` right after a connect waits for this wallet's profile.
        { immediate: true, flush: 'sync' },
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

  /**
   * Mints `name` (lowercase on-chain) to the wallet, unless it holds it
   * already, and frees the name it minted before. A name someone else holds,
   * on-chain or in a profile, or one of the site's pages, rejects with a 409;
   * a transaction cancelled or failed (its toast says why) with an AbortError.
   */
  async function mint(name: string) {
    const owner = address.value;
    if (!owner) throw new Error('No wallet');
    const key = name.toLowerCase();
    const taken = createError({ statusCode: 409 });
    if (isReservedName(key)) throw taken;
    const usernames = client.solucky.accounts.username;
    const [[pda], held] = await Promise.all([
      findUsernamePda({ name: key }, { programAddress }),
      $fetch<{ a: string }>(`/api/profile/${key}`).catch(() => null),
    ]);
    const minted = await usernames.fetchMaybe(pda, { commitment: 'confirmed' });
    if (minted.exists && minted.data.owner === owner) return;
    if (minted.exists || (held && held.a !== owner)) throw taken;

    const before = me.value?.name.toLowerCase();
    const [old] = before ? await findUsernamePda({ name: before }, { programAddress }) : [null];
    const oldMinted = old ? await usernames.fetchMaybe(old, { commitment: 'confirmed' }) : null;
    const release = old && oldMinted?.exists && oldMinted.data.owner === owner ? old : null;
    const signature = await run(t('profile.minting', { name: `@${name}` }), async (config) =>
      client.sendTransaction(
        [
          ...(release
            ? [getReleaseUsernameInstruction({ owner: client.payer, username: release }, { programAddress })]
            : []),
          await getClaimUsernameInstructionAsync({ owner: client.payer, name: key }, { programAddress }),
        ],
        config,
      ),
    );
    if (!signature) throw new DOMException('Not minted', 'AbortError');
  }

  /** Mints a new name, signs in (if needed) and saves the profile; a taken name rejects with a 409. */
  async function save(form: ProfileForm) {
    if (me.value?.name.toLowerCase() !== form.name.toLowerCase()) await mint(form.name);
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

  /** After the player picks a wallet: signs in as its username, or opens the form to claim one. */
  async function welcome() {
    await loading;
    if (!address.value || signedIn.value || !canSignMessage.value) return;
    if (!me.value) open.value = true;
    else await logIn().catch(() => (open.value = true));
  }

  function close() {
    open.value = false;
  }

  return {
    me: readonly(me),
    open,
    signedIn,
    canSignMessage,
    save,
    logIn,
    welcome,
    close,
    /** Forgets this device's session (on disconnect). */
    signOut: () => keepSession(null),
  };
}
