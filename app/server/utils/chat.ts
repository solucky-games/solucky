/**
 * Chat and moderation: wallets the operator banned, kept with the profiles
 * (`b:<address>`), the lines of chat the rooms take, and the site's own chat
 * (its last lines in the `chat` storage, `site`, with the players' reports of
 * any chat's lines, `reports`). A banned wallet says
 * nothing, invites nobody and cannot save a profile, and its lines leave the
 * site's chat; any wallet says at most five lines at once, then one every
 * four seconds, however many pages it has open.
 */
import { isAddress } from '@solana/kit';
import type { H3Event } from 'h3';

import { POKER_CHAT_LENGTH, type PokerChat } from '../../app/utils/poker';
import { broadcast } from './durable';
import { parseProof, type Proof, whoOf } from './profile';
import { sameSecret } from './push';

const profiles = () => useStorage('profiles');

export const isBanned = async (address: string) => !!(await profiles().getItem(`b:${address}`));

export async function setBanned(address: string, banned: boolean) {
  if (!banned) return profiles().removeItem(`b:${address}`);
  await profiles().setItem(`b:${address}`, Date.now());
  await removeSiteLines((line) => line.a === address);
}

/** Lines a wallet may say at once, and how many more it earns a second. */
const BURST = 5;
const PER_SECOND = 0.25;
// ponytail: in memory, so the Durable Object's sleep refills every budget; keep it in storage if that is abused.
const budgets = new Map<string, { tokens: number; at: number }>();

/** Takes one line from a wallet's budget: false when it has none left. */
export function spend(address: string, now = Date.now()): boolean {
  const budget = budgets.get(address) ?? { tokens: BURST, at: now };
  budget.tokens = Math.min(BURST, budget.tokens + ((now - budget.at) / 1000) * PER_SECOND);
  budget.at = now;
  budgets.set(address, budget);
  if (budget.tokens < 1) return false;
  budget.tokens--;
  return true;
}

/** A wallet's line of chat, or null if it is banned or has said too much. */
export async function chatLine(address: string, channel: 'v' | 'p', text: string): Promise<PokerChat | null> {
  if ((await isBanned(address)) || !spend(address)) return null;
  return { c: channel, who: await whoOf(address), m: text, at: Date.now() };
}

/** Lets only the operator through: the site's push secret (`NUXT_PUSH_SECRET`) as a Bearer token. */
export async function requireOperator(event: H3Event) {
  const secret = useRuntimeConfig(event).pushSecret;
  if (!secret || !(await sameSecret(getRequestHeader(event, 'authorization'), `Bearer ${secret}`)))
    throw createError({ statusCode: 401 });
}

/** A line of the site's chat as kept: the profile is read each time it is shown, so a new name shows. */
interface Kept {
  a: string;
  m: string;
  at: number;
}

/** Lines the site's chat keeps. */
export const SITE_CHAT_KEPT = 50;

const chat = () => useStorage('chat');
// The object answers several sockets at once, between their awaits: one change to the chat's storage at a time.
let editing: Promise<unknown> = Promise.resolve();
function edit<T>(key: 'site' | 'reports', change: (items: T[]) => T[]): Promise<void> {
  const run = editing.then(async () => {
    await chat().setItem(key, change((await chat().getItem<T[]>(key)) ?? []));
  });
  editing = run.catch(() => {});
  return run;
}

/** The site's chat, as everyone sees it. */
export async function siteChat(): Promise<PokerChat[]> {
  const kept = (await chat().getItem<Kept[]>('site')) ?? [];
  return Promise.all(kept.map(async ({ a, m, at }) => ({ c: 'v' as const, who: await whoOf(a), m, at })));
}

/** A line in the site's chat from a wallet with a profile: everyone on the site hears it. */
export async function saySite(address: string, text: string) {
  const line = await chatLine(address, 'v', text);
  if (!line?.who.name) return;
  await edit<Kept>('site', (lines) => [...lines, { a: address, m: text, at: line.at }].slice(-SITE_CHAT_KEPT));
  broadcast({ t: 'chat', c: [line] });
}

/** Takes lines out of the site's chat (the operator's, or a ban's), and everyone gets the rest. */
export async function removeSiteLines(gone: (line: Kept) => boolean): Promise<number> {
  let removed = 0;
  await edit<Kept>('site', (lines) => {
    const left = lines.filter((line) => !gone(line));
    removed = lines.length - left.length;
    return left;
  });
  if (removed) broadcast({ t: 'chat', c: await siteChat(), all: true });
  return removed;
}

/** A player's report of a line in any chat: who wrote it (`a`), what and when, as the reporter saw it. */
export interface Report {
  proof: Proof;
  a: string;
  m: string;
  at: number;
}

/** Reports the operator can read: the latest. */
export const REPORTS_KEPT = 200;

export function parseReport(value: unknown): Report | null {
  const body = value as Partial<Record<keyof Report, unknown>> | null;
  const proof = parseProof(body?.proof);
  if (!proof || typeof body?.a !== 'string' || !isAddress(body.a) || body.a === proof.address) return null;
  if (typeof body.m !== 'string' || !body.m || body.m.length > POKER_CHAT_LENGTH) return null;
  if (!Number.isSafeInteger(body.at) || (body.at as number) < 0) return null;
  return { proof, a: body.a, m: body.m, at: body.at as number };
}

/** Keeps a report for the operator: by whom, about whom, the line, and when it was sent. */
export const keepReport = ({ proof, a, m, at }: Report) =>
  edit<object>('reports', (reports) =>
    [...reports, { by: proof.address, a, m, at, on: Date.now() }].slice(-REPORTS_KEPT),
  );

export const reports = async () => (await chat().getItem<object[]>('reports')) ?? [];
