import { MatchStatus } from '@solucky/client';
import { describe, expect, it } from 'vitest';

import { queensNews } from '../server/utils/queensRoom';

const [opener, joiner, nobody] = [
  'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF',
  'AULjrh',
  '11111111111111111111111111111111',
];
const match = (status: MatchStatus, players: string[], turn = 0, plies = 0) =>
  ({ status, players, turn, plies }) as Parameters<typeof queensNews>[0];

describe('Queens news', () => {
  it('tells the invited player of a challenge once', () => {
    const first = queensNews(match(MatchStatus.Waiting, [opener, joiner]), null);
    expect(first.news).toEqual([{ to: joiner, kind: 'challenge' }]);
    expect(queensNews(match(MatchStatus.Waiting, [opener, joiner]), first.notice).news).toEqual([]);
    // A match open to anyone challenges nobody.
    expect(queensNews(match(MatchStatus.Waiting, [opener, nobody]), null).news).toEqual([]);
  });

  it('tells the player to move of each move once, and nothing while dealing or after', () => {
    const { notice } = queensNews(match(MatchStatus.Waiting, [opener, joiner]), null);
    expect(queensNews(match(MatchStatus.Dealing, [opener, joiner]), notice).news).toEqual([]);
    const start = queensNews(match(MatchStatus.Playing, [opener, joiner], 1, 0), notice);
    expect(start.news).toEqual([{ to: joiner, kind: 'turn' }]);
    expect(queensNews(match(MatchStatus.Playing, [opener, joiner], 1, 0), start.notice).news).toEqual([]);
    const next = queensNews(match(MatchStatus.Playing, [opener, joiner], 0, 1), start.notice);
    expect(next.news).toEqual([{ to: opener, kind: 'turn' }]);
    expect(queensNews(match(MatchStatus.Over, [opener, joiner], 1, 2), next.notice).news).toEqual([]);
  });
});
