// SPDX-License-Identifier: Apache-2.0
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import type { CircuitName, HourmarkPrivateState } from '@hourmark/contract';
import { zkConfigPath } from '@hourmark/contract/node';
import { WebSocket } from 'ws';
import type { NetworkConfig } from './config.js';
import type { FeeWallet } from './wallet.js';

/** Every impure circuit of the compiled contract, so a new circuit cannot be missed here. */
export type CircuitId = CircuitName;

/** A built transaction stays valid this long; long enough for a slow proof. */
export const TX_TTL_SECONDS = 30 * 60;

/** Read-only access to public contract state: no wallet, no proof server, nothing to fund. */
export const buildReadProviders = (network: NetworkConfig) => ({
  publicDataProvider: indexerPublicDataProvider({
    queryURL: network.indexer,
    subscriptionURL: network.indexerWS,
    webSocket: WebSocket as never,
  }),
});

export type ReadProviders = ReturnType<typeof buildReadProviders>;

export const buildProviders = (network: NetworkConfig, wallet: FeeWallet, password: string, stateDir: string) => {
  const zkConfigProvider = new NodeZkConfigProvider<CircuitId>(zkConfigPath);
  return {
    ...buildReadProviders(network),
    privateStateProvider: levelPrivateStateProvider<string, HourmarkPrivateState>({
      midnightDbName: `${stateDir}/private-state-db`,
      privateStateStoreName: `hourmark-${network.name}`,
      accountId: wallet.address,
      privateStoragePasswordProvider: () => password,
    }),
    zkConfigProvider,
    proofProvider: httpClientProofProvider({ url: network.proofServer, zkConfigProvider }),
    walletProvider: wallet.provider,
    midnightProvider: wallet.provider,
    config: { networkId: network.networkId, ttlSeconds: TX_TTL_SECONDS },
  };
};

export type HourmarkProviders = ReturnType<typeof buildProviders>;
