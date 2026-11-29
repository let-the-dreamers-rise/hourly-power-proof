// SPDX-License-Identifier: Apache-2.0
//
// Network endpoints. Secrets never live here: the wallet seed, the private
// state password and the Blockfrost token come from the environment (see
// .env.example), and redactSecrets() keeps the token out of every log line.

export type NetworkName = 'local' | 'preview' | 'preprod';
export const NETWORK_NAMES: readonly NetworkName[] = ['local', 'preview', 'preprod'];

export type NetworkConfig = {
  readonly name: NetworkName;
  /** Network id the ledger and wallet use for addresses and transactions. */
  readonly networkId: 'undeployed' | 'preview' | 'preprod';
  readonly indexer: string;
  readonly indexerWS: string;
  readonly node: string;
  readonly nodeWS: string;
  readonly proofServer: string;
  readonly faucet: string | undefined;
};

const env = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};

const LOCAL_PROOF_SERVER = 'http://127.0.0.1:6300';

const withToken = (url: string, token: string): string =>
  `${url}${url.includes('?') ? '&' : '?'}project_id=${encodeURIComponent(token)}`;

/** Midnight's own Preprod endpoints were retired in October 2026; Blockfrost serves Preprod now. */
const blockfrostToken = (): string => {
  const token = env('BLOCKFROST_PROJECT_ID');
  if (!token) {
    throw new Error(
      'Preprod needs a Blockfrost token: create a Midnight Preprod project at blockfrost.io and set BLOCKFROST_PROJECT_ID (see .env.example), or use --network preview.',
    );
  }
  if (!token.startsWith('nightpreprod')) throw new Error('BLOCKFROST_PROJECT_ID must be a Midnight Preprod project id (starts with nightpreprod)');
  return token;
};

export const networkConfig = (name: NetworkName): NetworkConfig => {
  if (name === 'local') {
    // The local stack (infra/compose.yml) publishes non-default ports. On WSL
    // set HOURMARK_LOCAL_HOST to the WSL address if localhost is not forwarded.
    const host = env('HOURMARK_LOCAL_HOST') ?? '127.0.0.1';
    return {
      name,
      networkId: 'undeployed',
      indexer: `http://${host}:18088/api/v4/graphql`,
      indexerWS: `ws://${host}:18088/api/v4/graphql/ws`,
      node: `http://${host}:19944`,
      nodeWS: `ws://${host}:19944`,
      proofServer: env('HOURMARK_PROOF_SERVER') ?? `http://${host}:16300`,
      faucet: undefined,
    };
  }
  if (name === 'preview') {
    return {
      name,
      networkId: 'preview',
      indexer: 'https://indexer.preview.midnight.network/api/v4/graphql',
      indexerWS: 'wss://indexer.preview.midnight.network/api/v4/graphql/ws',
      node: 'https://rpc.preview.midnight.network',
      nodeWS: 'wss://rpc.preview.midnight.network',
      proofServer: env('HOURMARK_PROOF_SERVER') ?? LOCAL_PROOF_SERVER,
      faucet: 'https://faucet.preview.midnight.network',
    };
  }
  const token = blockfrostToken();
  return {
    name,
    networkId: 'preprod',
    indexer: withToken('https://midnight-preprod.blockfrost.io/api/v0', token),
    indexerWS: withToken('wss://midnight-preprod.blockfrost.io/api/v0/ws', token),
    node: withToken('https://rpc.midnight-preprod.blockfrost.io', token),
    nodeWS: withToken('wss://rpc.midnight-preprod.blockfrost.io', token),
    proofServer: env('HOURMARK_PROOF_SERVER') ?? LOCAL_PROOF_SERVER,
    faucet: 'https://faucet.preprod.midnight.network',
  };
};

export const isNetworkName = (v: string): v is NetworkName => (NETWORK_NAMES as readonly string[]).includes(v);

/** Strip API tokens from anything about to be printed: errors can carry full URLs. */
export const redactSecrets = (text: string): string =>
  text.replace(/(project_id=)[^&\s"'<>]+/gi, '$1REDACTED').replace(/\bnight(preprod|mainnet)[A-Za-z0-9]+/g, 'night$1REDACTED');

/** The genesis wallet of the local dev preset. Holds test NIGHT; never use it elsewhere. */
export const LOCAL_GENESIS_SEED = '0000000000000000000000000000000000000000000000000000000000000001';

export const walletSeedFor = (network: NetworkConfig): string => {
  const seed = env('HOURMARK_WALLET_SEED');
  if (seed) {
    if (!/^(?:[0-9a-fA-F]{2}){16,64}$/.test(seed)) throw new Error('HOURMARK_WALLET_SEED must be 32-128 hex characters');
    return seed;
  }
  if (network.name === 'local') return LOCAL_GENESIS_SEED;
  throw new Error(`Set HOURMARK_WALLET_SEED to a funded ${network.name} wallet seed (see .env.example).`);
};

export const privateStatePasswordFor = (network: NetworkConfig): string => {
  const password = env('HOURMARK_PRIVATE_STATE_PASSWORD');
  if (password) {
    if (password.length < 16) throw new Error('HOURMARK_PRIVATE_STATE_PASSWORD must be at least 16 characters');
    return password;
  }
  if (network.name === 'local') return 'Local-Network-Only-Placeholder-1';
  throw new Error(
    'Set HOURMARK_PRIVATE_STATE_PASSWORD (16+ characters, 3 of: upper, lower, digit, symbol) to encrypt private state.',
  );
};
