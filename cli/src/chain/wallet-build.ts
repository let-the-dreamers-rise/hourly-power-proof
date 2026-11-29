// SPDX-License-Identifier: Apache-2.0
//
// The three wallets testkit-js builds (shielded, unshielded, DUST), built here
// with a transaction history that keeps nothing. testkit's own builder holds
// every wallet transaction in memory. Nothing in Hourmark reads that history,
// and on a public network it grows with the chain until the heap runs out
// partway through the first sync.

import {
  DEFAULT_DUST_OPTIONS,
  MidnightWalletProvider,
  WalletFactory,
  WalletSeeds,
  type EnvironmentConfiguration,
} from '@midnight-ntwrk/testkit-js';
import {
  DefaultForkSchedule,
  NoOpTransactionHistoryStorage,
  PublicKey,
  UnshieldedWallet,
  createKeystore,
  type DefaultConfiguration,
} from '@midnightntwrk/wallet-sdk';
import type { Logger } from 'pino';

/** testkit's own configuration for an environment, except for the history store. */
type WalletConfiguration = DefaultConfiguration & { readonly forks: typeof DefaultForkSchedule };

export const walletConfiguration = (env: EnvironmentConfiguration): WalletConfiguration => ({
  forks: DefaultForkSchedule,
  indexerClientConnection: { indexerHttpUrl: env.indexer, indexerWsUrl: env.indexerWS },
  provingServerUrl: new URL(env.proofServer),
  networkId: env.walletNetworkId,
  relayURL: new URL(env.nodeWS),
  txHistoryStorage: new NoOpTransactionHistoryStorage(),
  costParameters: { feeBlocksMargin: 5 },
});

export const buildWalletProvider = async (
  logger: Logger,
  env: EnvironmentConfiguration,
  seed: string,
): Promise<MidnightWalletProvider> => {
  const config = walletConfiguration(env);
  const seeds = WalletSeeds.fromMasterSeed(seed);
  const keystore = createKeystore({ kind: 'schnorr', secret: seeds.unshielded }, env.walletNetworkId);
  const [shielded, unshielded, dust] = await Promise.allSettled([
    WalletFactory.createShieldedWallet(config, seeds.shielded),
    UnshieldedWallet(config).startWithPublicKey(PublicKey.fromKeyStore(keystore)),
    WalletFactory.createDustWallet(config, seeds.dust, DEFAULT_DUST_OPTIONS),
  ]);
  if (shielded.status === 'rejected' || unshielded.status === 'rejected' || dust.status === 'rejected') {
    const settled = [shielded, unshielded, dust];
    await stopAll(settled.flatMap((r): Stoppable[] => (r.status === 'fulfilled' ? [r.value] : [])));
    throw settled.find((r) => r.status === 'rejected')?.reason;
  }
  const parts = [shielded.value, unshielded.value, dust.value];
  const wallet = await orStop(parts, () => WalletFactory.createWalletFacade(config, shielded.value, unshielded.value, dust.value));
  return orStop([wallet], () => MidnightWalletProvider.withWallet(logger, env, wallet, seeds, keystore));
};

type Stoppable = { stop(): Promise<void> };

/** Stop what was built; a failure to stop must not hide the error that got us here. */
const stopAll = async (wallets: readonly Stoppable[]): Promise<void> => {
  await Promise.allSettled(wallets.map((w) => w.stop()));
};

/** Run the next build step, stopping what is already running if it fails. */
const orStop = async <T>(running: readonly Stoppable[], step: () => Promise<T>): Promise<T> => {
  try {
    return await step();
  } catch (error) {
    await stopAll(running);
    throw error;
  }
};
