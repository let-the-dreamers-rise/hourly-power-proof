// SPDX-License-Identifier: Apache-2.0
import type { EnvironmentConfiguration } from '@midnight-ntwrk/testkit-js';
import { DefaultForkSchedule, NoOpTransactionHistoryStorage } from '@midnightntwrk/wallet-sdk';
import { describe, expect, it } from 'vitest';
import { walletConfiguration } from '../src/chain/wallet-build.js';

const env = {
  walletNetworkId: 'preview',
  networkId: 'preview',
  indexer: 'https://indexer.example/api/v4/graphql',
  indexerWS: 'wss://indexer.example/api/v4/graphql/ws',
  node: 'https://rpc.example',
  nodeWS: 'wss://rpc.example',
  proofServer: 'http://127.0.0.1:6300',
  faucet: undefined,
} as unknown as EnvironmentConfiguration;

describe('walletConfiguration', () => {
  it('matches testkit-js for the environment', () => {
    const config = walletConfiguration(env);
    expect(config.networkId).toBe('preview');
    expect(config.forks).toBe(DefaultForkSchedule);
    expect(config.indexerClientConnection).toEqual({
      indexerHttpUrl: 'https://indexer.example/api/v4/graphql',
      indexerWsUrl: 'wss://indexer.example/api/v4/graphql/ws',
    });
    expect(config.provingServerUrl?.href).toBe('http://127.0.0.1:6300/');
    expect(config.relayURL.href).toBe('wss://rpc.example/');
    expect(config.costParameters).toEqual({ feeBlocksMargin: 5 });
  });

  it('keeps no transaction history, and each wallet set gets its own store', async () => {
    const a = walletConfiguration(env);
    const b = walletConfiguration(env);
    expect(a.txHistoryStorage).toBeInstanceOf(NoOpTransactionHistoryStorage);
    expect(a.txHistoryStorage).not.toBe(b.txHistoryStorage);
    expect(await a.txHistoryStorage.getAll()).toEqual([]);
  });
});
