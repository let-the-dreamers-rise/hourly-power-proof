// SPDX-License-Identifier: Apache-2.0
import { locateLeaf, type Ledger } from '@hourmark/contract';
import { HourmarkInputError } from './errors.js';

type Tree = Ledger['certificates'];

/**
 * Tree index of a leaf that was just inserted, searching from the tree's
 * firstFree() before the insert. Issuers and attestors report this index to
 * the holder; the holder needs it to build a membership proof.
 */
export const locateIndex = (tree: Tree, leaf: Uint8Array, hint: bigint): bigint => {
  const index = locateLeaf(tree, leaf, hint);
  if (index === undefined) throw new HourmarkInputError(`leaf not found in the tree from index ${hint}`);
  return index;
};
