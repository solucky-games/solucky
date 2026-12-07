/**
 * Regenerates the TypeScript client in clients/js/src/generated from the
 * program's IDL. Run `bun run program:build` first to refresh idl/solucky.json.
 */
import { type AnchorIdl, rootNodeFromAnchor } from '@codama/nodes-from-anchor';
import { renderVisitor } from '@codama/renderers-js';
import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  createFromRoot,
  numberTypeNode,
  publicKeyTypeNode,
  variablePdaSeedNode,
} from 'codama';

import idl from '../idl/solucky.json' with { type: 'json' };

const codama = createFromRoot(rootNodeFromAnchor(idl as AnchorIdl));

// Accounts whose seeds read another account's data (`purse.owner`) or that
// the program opens by hand get no PDA from the IDL: declared here.
const seeds = (prefix: string, key: string, last: string, size: 'u32' | 'u64' | null) => [
  constantPdaSeedNodeFromString('utf8', prefix),
  variablePdaSeedNode(key, publicKeyTypeNode()),
  variablePdaSeedNode(last, size ? numberTypeNode(size) : publicKeyTypeNode()),
];
codama.update(
  addPdasVisitor({
    solucky: [
      { name: 'ticket', seeds: seeds('ticket', 'round', 'number', 'u32') },
      { name: 'bet', seeds: seeds('bet', 'round', 'owner', null) },
      { name: 'table', seeds: seeds('table', 'creator', 'nonce', 'u64') },
      { name: 'queensMatch', seeds: seeds('match', 'opener', 'nonce', 'u64') },
      { name: 'pokerTable', seeds: seeds('poker', 'creator', 'nonce', 'u64') },
      { name: 'blackjackTable', seeds: seeds('blackjack', 'creator', 'nonce', 'u64') },
    ],
  }),
);
await codama.accept(
  renderVisitor(new URL('../clients/js', import.meta.url).pathname, {
    kitImportStrategy: 'rootOnly',
    syncPackageJson: true,
  }),
);
console.log('Generated clients/js/src/generated');
