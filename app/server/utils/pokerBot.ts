/**
 * The house's player at poker (server/utils/pokerRoom.ts seats it): what it
 * does on its turn. It decides from the table as its own seat sees it, the
 * `PokerView` any player gets, so it knows its two cards and the board and
 * never another player's hand.
 *
 * It plays the odds: it deals the cards it cannot see at random a few
 * hundred times to learn how often its hand wins, bets and raises when that
 * is well above its share, calls when the pot pays for the risk, and folds
 * otherwise. A short stack goes all in or folds.
 */
import type { PokerMove, PokerView } from '../../app/utils/poker';
import { bestHand } from './poker';

const DECK = [...'shdc'].flatMap((suit) => [...'23456789TJQKA'].map((rank) => rank + suit));
/** Deals per decision: enough to tell a good hand from a bad one, cheap enough for the Durable Object. */
const RUNS = 200;

/**
 * How often `cards` win against `opponents` unknown hands, the board filled
 * out at random: from 0 to 1, a tie counting as its share.
 */
export function equity(cards: string[], board: string[], opponents: number, runs = RUNS, rand = Math.random): number {
  const seen = new Set([...cards, ...board]);
  const unseen = DECK.filter((card) => !seen.has(card));
  const missing = 5 - board.length;
  const need = missing + opponents * 2;
  let won = 0;
  for (let run = 0; run < runs; run++) {
    // Shuffles only the cards this deal needs to the front.
    for (let i = 0; i < need; i++) {
      const j = i + Math.floor(rand() * (unseen.length - i));
      [unseen[i], unseen[j]] = [unseen[j]!, unseen[i]!];
    }
    const full = [...board, ...unseen.slice(0, missing)];
    const mine = bestHand([...cards, ...full]).score;
    let tied = 1;
    let lost = false;
    for (let o = 0; o < opponents && !lost; o++) {
      const theirs = bestHand([unseen[missing + o * 2]!, unseen[missing + o * 2 + 1]!, ...full]).score;
      if (theirs > mine) lost = true;
      else if (theirs === mine) tied++;
    }
    if (!lost) won += 1 / tied;
  }
  return won / runs;
}

/** The house's move on its turn, from what its seat sees. Always one the table takes. */
export function botMove(view: PokerView, rand = Math.random, runs = RUNS): PokerMove {
  const me = view.you === null ? null : view.seats[view.you];
  const owed = me ? view.toCall - me.bet : 0;
  const pass: PokerMove = { a: owed > 0 ? 'fold' : 'check' };
  if (!me || me.cards.length !== 2 || me.cards.some((card) => !card)) return pass;
  const call: PokerMove = { a: owed > 0 ? 'call' : 'check' };
  const all = me.bet + me.stack;
  const bb = view.blinds[1];
  /** A raise to about `to`, within what the table allows; all in when that is within a big blind. */
  const raise = (to: number): PokerMove => {
    if (!view.mayRaise || all <= view.toCall) return call;
    const target = Math.min(all, Math.max(view.minRaise, Math.round(to)));
    return { a: 'raise', to: all - target < bb ? all : target };
  };

  const opponents = view.seats.filter((seat, i) => seat && i !== view.you && !seat.folded && seat.cards.length).length;
  const chance = equity(me.cards as string[], view.board, Math.max(1, opponents), runs, rand);
  /** Its chance against its fair share of the pot: 1 is an average hand at this table. */
  const edge = chance * (Math.max(1, opponents) + 1);
  const odds = owed > 0 ? owed / (view.pot + owed) : 0;

  // A short stack has no room to play a hand out: all in or out.
  if (all <= bb * 10) return edge > 1 ? raise(all) : chance >= odds ? call : pass;
  if (owed <= 0) return edge > 1.2 || rand() < 0.1 ? raise(view.toCall + (view.pot * 2) / 3) : pass;
  if (chance < odds) return pass;
  return edge > 1.4 ? raise(view.toCall + (view.pot * 2) / 3) : call;
}
