// SPDX-License-Identifier: Apache-2.0
// Public deployment records written by `hourmark demo` (deployments/*.json).
// They hold addresses, public keys and transaction hashes only.

export type TxRecord = {
  readonly circuit: string;
  readonly txId: string;
  readonly txHash: string;
  readonly blockHeight: number;
  readonly blockHash: string;
  readonly at: string;
};

export type ClaimRecordJson = {
  readonly date: string;
  readonly claimId: string;
  readonly matchBps: number;
  readonly fullHours: number;
  readonly txHash: string;
  readonly blockHeight: number;
};

export type DeploymentRecord = {
  readonly network: string;
  readonly contractAddress: string | null;
  readonly publicKeys: Readonly<Record<string, string>>;
  readonly transactions: readonly TxRecord[];
  readonly claims: readonly ClaimRecordJson[];
  readonly doubleClaimAttempt?: { readonly date: string; readonly refused: boolean; readonly message: string };
};

const records = import.meta.glob<DeploymentRecord>('../../../deployments/*.json', { eager: true, import: 'default' });

const byNetwork = (name: string): DeploymentRecord | undefined =>
  Object.entries(records).find(([path]) => path.endsWith(`/${name}.json`))?.[1];

export const NETWORK_TITLE: Readonly<Record<string, string>> = {
  preprod: 'Midnight Preprod',
  preview: 'Midnight Preview',
  local: 'Local Midnight network (rehearsal)',
};

/** The public-network run to show first: Preprod if it exists, else Preview. */
export const PUBLIC_RUN = byNetwork('preprod') ?? byNetwork('preview');
export const LOCAL = byNetwork('local');
