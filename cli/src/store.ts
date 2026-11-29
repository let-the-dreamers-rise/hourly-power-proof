// SPDX-License-Identifier: Apache-2.0
//
// Local operator state, one file per network under .hourmark/ (gitignored,
// written owner-only). It holds role secret keys and the openings a factory
// needs to claim, so it must never be committed or shared. Public results
// (addresses, transaction hashes, claim summaries) go to deployments/ instead.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { redactSecrets } from './chain/config.js';
import { writeOwnerOnly } from './owner-only.js';
import { dirname, join } from 'node:path';
import type { HeldCertificate, MeterDay } from '@hourmark/contract';
import { newIdentity, parseTagged, stringifyTagged, toHex, type Identity } from '@hourmark/sdk';
import type { TxReceipt } from './chain/contract.js';
import type { NetworkName } from './chain/config.js';

export type Role = 'operator' | 'issuer' | 'attestor' | 'factory';
export const ROLES: readonly Role[] = ['operator', 'issuer', 'attestor', 'factory'];

export type HeldMeterDay = { readonly date: string; readonly meterDay: MeterDay; readonly index: bigint };

export type ClaimSummary = {
  readonly date: string;
  readonly claimId: string;
  readonly matchBps: bigint;
  readonly fullHours: bigint;
  readonly receipt: TxReceipt;
};

export type LocalState = {
  readonly version: 1;
  readonly network: NetworkName;
  readonly identities: Readonly<Record<Role, Identity>>;
  readonly contractAddress?: string;
  readonly receipts: readonly TxReceipt[];
  readonly certificates: readonly (HeldCertificate & { readonly bundleId: string })[];
  readonly meterDays: readonly HeldMeterDay[];
  readonly claims: readonly ClaimSummary[];
};

export const stateDirFor = (root: string, network: NetworkName): string => join(root, '.hourmark', network);
const statePath = (root: string, network: NetworkName) => join(stateDirFor(root, network), 'state.json');

export const freshState = (network: NetworkName): LocalState => ({
  version: 1,
  network,
  identities: { operator: newIdentity(), issuer: newIdentity(), attestor: newIdentity(), factory: newIdentity() },
  receipts: [],
  certificates: [],
  meterDays: [],
  claims: [],
});

export const loadState = (root: string, network: NetworkName): LocalState => {
  const path = statePath(root, network);
  if (!existsSync(path)) return freshState(network);
  const state = parseTagged<LocalState>(readFileSync(path, 'utf8'));
  if (state.version !== 1 || state.network !== network) throw new Error(`unexpected state file at ${path}`);
  return state;
};

export const saveState = (root: string, state: LocalState): void => {
  const path = statePath(root, state.network);
  mkdirSync(dirname(path), { recursive: true });
  writeOwnerOnly(path, stringifyTagged(state));
};

/** Public record for the README: no secrets, no openings, no load data. */
export const publicRecord = (state: LocalState) => ({
  network: state.network,
  contractAddress: state.contractAddress ?? null,
  publicKeys: Object.fromEntries(ROLES.map((r) => [r, toHex(state.identities[r].publicKey)])),
  // Listed field by field so a new receipt field is never published by accident.
  transactions: state.receipts.map((r) => ({
    circuit: r.circuit,
    txId: r.txId,
    txHash: r.txHash,
    blockHeight: r.blockHeight,
    blockHash: r.blockHash,
    at: r.at,
  })),
  claims: state.claims.map((c) => ({
    date: c.date,
    claimId: c.claimId,
    matchBps: Number(c.matchBps),
    fullHours: Number(c.fullHours),
    txHash: c.receipt.txHash,
    blockHeight: c.receipt.blockHeight,
  })),
});

export type PublicExtra = {
  readonly dataNotice?: Readonly<Record<string, string>>;
  readonly doubleClaimAttempt?: { readonly date: string; readonly refused: boolean; readonly message: string };
};

/** The file is committed, so it is redacted once more as a last line of defence. */
export const writePublicRecord = (root: string, state: LocalState, extra: PublicExtra = {}): string => {
  const path = join(root, 'deployments', `${state.network}.json`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${redactSecrets(JSON.stringify({ ...publicRecord(state), ...extra }, null, 2))}\n`);
  return path;
};
