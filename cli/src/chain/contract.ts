// SPDX-License-Identifier: Apache-2.0
//
// Deploy and call the Hourmark contract through Midnight.js. Every call runs
// the circuit locally, proves it on the proof server, has the fee wallet
// balance it, and submits it. Role secrets travel only in private state.

import { Contract, ledger, witnesses, type HourmarkPrivateState, type Ledger } from '@hourmark/contract';
import { ContractState } from '@midnight-ntwrk/compact-runtime';
import { zkConfigPath } from '@hourmark/contract/node';
import { deployContract, submitCallTx } from '@midnight-ntwrk/midnight-js-contracts';
import { CompiledContract } from '@midnight-ntwrk/midnight-js-protocol/v9/compact-js';
import type { CircuitId, HourmarkProviders, ReadProviders } from './providers.js';

export const compiledHourmark = CompiledContract.make('hourmark', Contract).pipe(
  CompiledContract.withWitnesses(witnesses as never),
  CompiledContract.withCompiledFileAssets(zkConfigPath),
);

export type TxReceipt = {
  readonly circuit: CircuitId | 'deploy';
  readonly txId: string;
  readonly txHash: string;
  readonly blockHeight: number;
  readonly blockHash: string;
  readonly at: string;
};

const receipt = (circuit: TxReceipt['circuit'], pub: {
  txId: unknown;
  txHash: unknown;
  blockHeight: number;
  blockHash: unknown;
}): TxReceipt => ({
  circuit,
  txId: String(pub.txId),
  txHash: String(pub.txHash),
  blockHeight: pub.blockHeight,
  blockHash: String(pub.blockHash),
  at: new Date().toISOString(),
});

export const deployHourmark = async (
  providers: HourmarkProviders,
  operatorSecret: Uint8Array,
): Promise<{ contractAddress: string; receipt: TxReceipt }> => {
  const deployed = await deployContract(providers as never, {
    compiledContract: compiledHourmark as never,
    privateStateId: 'operator',
    initialPrivateState: { secretKey: operatorSecret } satisfies HourmarkPrivateState,
    args: [],
  } as never);
  const pub = (deployed as { deployTxData: { public: { contractAddress: string } & Parameters<typeof receipt>[1] } })
    .deployTxData.public;
  return { contractAddress: pub.contractAddress, receipt: receipt('deploy', pub) };
};

/** Call one circuit as the holder of `privateState`, stored under `role`. */
export const callAs = async (
  providers: HourmarkProviders,
  contractAddress: string,
  role: string,
  privateState: HourmarkPrivateState,
  circuitId: CircuitId,
  args: readonly unknown[],
): Promise<TxReceipt> => {
  await providers.privateStateProvider.forContract(contractAddress as never).set(role, privateState);
  const submitted = await submitCallTx(providers as never, {
    compiledContract: compiledHourmark as never,
    contractAddress,
    privateStateId: role,
    circuitId,
    args,
  } as never);
  const pub = (submitted as { public: Parameters<typeof receipt>[1] }).public;
  return receipt(circuitId, pub);
};

export const readLedger = async (providers: ReadProviders, contractAddress: string): Promise<Ledger> => {
  const read = await providers.publicDataProvider.queryContractState(contractAddress as never);
  if (!read) throw new Error(`no contract at ${contractAddress}`);
  return ledger(read.contractState.deserialize({ v9: ContractState }).data);
};
