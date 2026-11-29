// SPDX-License-Identifier: Apache-2.0
//
// Witness implementations for the Hourmark contract. Witnesses run on the
// caller's own machine and feed private data into a proof. The contract never
// trusts them: every value they return is checked inside the circuit.

import type { WitnessContext } from '@midnight-ntwrk/compact-runtime';
import {
  pureCircuits,
  type CertificateSlot,
  type GranularCertificate,
  type Ledger,
  type MeterDay,
  EnergySource,
} from './managed/hourmark/contract/index.js';

export const HOURS_PER_CLAIM = 24;

/** A certificate opening plus the leaf index the issuer reported at issuance. */
export type HeldCertificate = {
  readonly certificate: GranularCertificate;
  readonly treeIndex: bigint;
};

/** The private inputs a factory needs to claim one meter-day. */
export type PendingClaim = {
  readonly meterDay: MeterDay;
  /** Leaf index of the meter-day, reported by the attestor. */
  readonly meterDayIndex: bigint;
  /** One entry per hour of the day; null where no certificate covers the hour. */
  readonly certificates: readonly (HeldCertificate | null)[];
};

/** Private state held by one participant (operator, issuer, attestor or factory). */
export type HourmarkPrivateState = {
  readonly secretKey: Uint8Array;
  readonly pendingClaim?: PendingClaim;
};

export type MerklePath = CertificateSlot['path'];

type Ctx = WitnessContext<Ledger, HourmarkPrivateState>;

export class WitnessError extends Error {
  override readonly name = 'WitnessError';
}

export const randomBytes32 = (): Uint8Array => {
  const out = new Uint8Array(32);
  globalThis.crypto.getRandomValues(out);
  return out;
};

/** A filler certificate for an hour with no coverage. Its secret is fresh, so
 *  the padding nullifier it produces is unlinkable and unique. */
export const paddingCertificate = (): GranularCertificate => ({
  issuer: new Uint8Array(32),
  productionDevice: new Uint8Array(32),
  energySource: EnergySource.other,
  productionHour: 0n,
  bundleQuantityWh: 0n,
  accountHolder: new Uint8Array(32),
  bundleSecret: randomBytes32(),
});

const requirePendingClaim = (ps: HourmarkPrivateState): PendingClaim => {
  if (!ps.pendingClaim) {
    throw new WitnessError('no pending claim in private state');
  }
  return ps.pendingClaim;
};

export const EMPTY_SLOT_INDEX = 0n;

type Tree = Ledger['certificates'];

/** Path for `leaf` at `index`. Uses the reported index rather than
 *  findPathForLeaf, which scans all 2^16 slots. A wrong index yields a path
 *  whose root is not on the ledger, and the circuit rejects it. */
export const pathAt = (tree: Tree, index: bigint, leaf: Uint8Array): MerklePath => {
  if (index < 0n || index >= tree.firstFree()) {
    throw new WitnessError(`tree index ${index} has not been filled yet`);
  }
  return tree.pathForLeaf(index, leaf);
};

/** True when `leaf` really sits at `index` in `tree` (current or historic root). */
export const isLeafAt = (tree: Tree, index: bigint, leaf: Uint8Array): boolean =>
  index >= 0n && index < tree.firstFree() && tree.checkRoot(pureCircuits.merkleRoot(tree.pathForLeaf(index, leaf)));

/** Find a leaf near a hint (the tree's firstFree() before the insert). */
export const locateLeaf = (tree: Tree, leaf: Uint8Array, hint: bigint, window = 64n): bigint | undefined => {
  const end = tree.firstFree();
  for (let i = hint < 0n ? 0n : hint; i < end && i < hint + window; i++) {
    if (isLeafAt(tree, i, leaf)) return i;
  }
  return undefined;
};

const emptySlotPath = (ledger: Ledger): MerklePath =>
  pathAt(ledger.certificates, EMPTY_SLOT_INDEX, pureCircuits.emptySlotLeaf());

export const witnesses = {
  callerSecret: ({ privateState }: Ctx): [HourmarkPrivateState, Uint8Array] => [
    privateState,
    privateState.secretKey,
  ],

  meterDay: ({ privateState }: Ctx): [HourmarkPrivateState, MeterDay] => [
    privateState,
    requirePendingClaim(privateState).meterDay,
  ],

  meterDayPath: ({ privateState, ledger }: Ctx, leaf: Uint8Array): [HourmarkPrivateState, MerklePath] => [
    privateState,
    pathAt(ledger.meterDays, requirePendingClaim(privateState).meterDayIndex, leaf),
  ],

  certificateSlot: ({ privateState, ledger }: Ctx, hour: bigint): [HourmarkPrivateState, CertificateSlot] => {
    const claim = requirePendingClaim(privateState);
    const held = claim.certificates[Number(hour)] ?? null;
    if (held === null) {
      return [privateState, { present: false, certificate: paddingCertificate(), path: emptySlotPath(ledger) }];
    }
    const leaf = pureCircuits.certificateLeaf(held.certificate);
    return [privateState, { present: true, certificate: held.certificate, path: pathAt(ledger.certificates, held.treeIndex, leaf) }];
  },
};

export type HourmarkWitnesses = typeof witnesses;
