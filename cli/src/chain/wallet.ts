// SPDX-License-Identifier: Apache-2.0
//
// The fee-paying wallet, built with Midnight's own testkit-js wallet provider
// (ledger-9 balancing and submission). It pays fees only; contract roles use
// separate identities held in private state.

import { unshieldedToken } from '@midnight-ntwrk/midnight-js-protocol/v9';
import type { MidnightWalletProvider, EnvironmentConfiguration } from '@midnight-ntwrk/testkit-js';
import pino, { type Logger } from 'pino';
import * as Rx from 'rxjs';
import { WebSocket } from 'ws';
import { redactSecrets, type NetworkConfig } from './config.js';
import { reportSyncProgress, type SyncView } from './sync-progress.js';
import { buildWalletProvider } from './wallet-build.js';

// The wallet SDK subscribes over GraphQL websockets.
(globalThis as { WebSocket?: unknown }).WebSocket ??= WebSocket;

const DUST_TIMEOUT_MS = 5 * 60_000;

/**
 * testkit-js's MidnightWalletProvider.build logs the wallet seed at info level.
 * This CLI never calls it, and still runs the provider's logger at warn and
 * strips the seed itself from every line, so a seed cannot reach a terminal or a
 * log file through it.
 */
const quietLogger = (seed: string): Logger =>
  pino(
    { level: 'warn' },
    { write: (line: string) => void process.stderr.write(redactSecrets(seed ? line.split(seed).join('[redacted]') : line)) },
  );

const safeStop = async (provider: MidnightWalletProvider, log: Log): Promise<void> => {
  try {
    await provider.stop();
  } catch (error) {
    // Reported, not thrown: it must not replace the result or error that led here.
    log(`the wallet did not stop cleanly: ${redactSecrets(error instanceof Error ? error.message : String(error))}`);
  }
};

export const environmentFor = (network: NetworkConfig): EnvironmentConfiguration => ({
  walletNetworkId: network.networkId as EnvironmentConfiguration['walletNetworkId'],
  networkId: network.networkId,
  indexer: network.indexer,
  indexerWS: network.indexerWS,
  node: network.node,
  nodeWS: network.nodeWS,
  proofServer: network.proofServer,
  faucet: network.faucet,
});

export type FeeWallet = {
  readonly provider: MidnightWalletProvider;
  readonly address: string;
  stop(): Promise<void>;
};

type Log = (message: string) => void;

/**
 * A first sync with a public network replays its whole history. testkit's own
 * wait gives up after 90 s without a state change, which a long replay easily
 * exceeds, so this waits on its own terms: an overall limit, not an idle one.
 */
export const SYNC_TIMEOUT_MS = 90 * 60_000;

/** Start the wallet, logging sync progress until it has caught up with the chain. */
const startSynced = async (provider: MidnightWalletProvider, log: Log): Promise<void> => {
  const states = provider.wallet.state() as Rx.Observable<SyncView>;
  const stopReporting = reportSyncProgress(states, log);
  const started = Date.now();
  try {
    await provider.start(false);
    await Rx.firstValueFrom(
      states.pipe(
        Rx.filter((s) => s.isSynced),
        Rx.timeout({
          first: SYNC_TIMEOUT_MS,
          with: () => Rx.throwError(() => new Error(`the wallet did not finish syncing within ${SYNC_TIMEOUT_MS / 60_000} minutes`)),
        }),
      ),
    );
    log(`wallet synced in ${Math.round((Date.now() - started) / 1000)} s`);
  } finally {
    stopReporting();
  }
};

/** The wallet's NIGHT (tNIGHT on test networks), ignoring any other unshielded token. */
const nightOf = (balances: Readonly<Record<string, bigint>>): bigint => balances[unshieldedToken().raw] ?? 0n;

const ensureDust = async (provider: MidnightWalletProvider, log: Log): Promise<void> => {
  const wallet = provider.wallet;
  const state = await wallet.waitForSyncedState();
  if (state.dust.balance(new Date()) > 0n) return;
  const unregistered = state.unshielded.availableCoins.filter(
    (c: { meta?: { registeredForDustGeneration?: boolean } }) => !c.meta?.registeredForDustGeneration,
  );
  if (unregistered.length > 0) {
    log(`registering ${unregistered.length} NIGHT UTXO(s) for DUST generation`);
    const recipe = await wallet.registerNightUtxosForDustGeneration(
      unregistered,
      provider.unshieldedKeystore.getPublicKey(),
      async (payload: Uint8Array) => provider.unshieldedKeystore.signData(payload),
    );
    await wallet.submitTransaction(await wallet.finalizeRecipe(recipe));
  }
  log('waiting for DUST to accrue (pays transaction fees)');
  await Rx.firstValueFrom(
    wallet.state().pipe(
      Rx.filter((s) => s.isSynced && s.dust.balance(new Date()) > 0n),
      Rx.timeout({ first: DUST_TIMEOUT_MS }),
    ),
  );
};

export type FeeWalletInfo = { readonly address: string; readonly night?: bigint; readonly dust?: bigint };

/** Address without syncing; balances only when asked, since a first sync can take minutes. */
export const describeFeeWallet = async (network: NetworkConfig, seed: string, sync: boolean, log: Log): Promise<FeeWalletInfo> => {
  const provider = await buildWalletProvider(quietLogger(seed), environmentFor(network), seed);
  const addressOf = () => provider.unshieldedKeystore.getBech32Address().toString();
  // Never started without --sync, so there is nothing to stop.
  if (!sync) return { address: addressOf() };
  try {
    const address = addressOf();
    log(`syncing wallet with ${network.name}`);
    await startSynced(provider, log);
    const state = await provider.wallet.waitForSyncedState();
    return { address, night: nightOf(state.unshielded.balances), dust: state.dust.balance(new Date()) };
  } finally {
    await safeStop(provider, log);
  }
};

export const openFeeWallet = async (network: NetworkConfig, seed: string, log: Log): Promise<FeeWallet> => {
  const provider = await buildWalletProvider(quietLogger(seed), environmentFor(network), seed);
  try {
    const address = provider.unshieldedKeystore.getBech32Address().toString();
    log(`syncing wallet with ${network.name}`);
    await startSynced(provider, log);
    const synced = await provider.wallet.waitForSyncedState();
    if (nightOf(synced.unshielded.balances) === 0n) {
      throw new Error(`the fee wallet ${address} holds no tNIGHT; fund it from ${network.faucet ?? 'the network faucet'}`);
    }
    await ensureDust(provider, log);
    return { provider, address, stop: () => provider.stop() };
  } catch (error) {
    await safeStop(provider, log);
    throw error;
  }
};
