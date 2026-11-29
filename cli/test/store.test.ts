// SPDX-License-Identifier: Apache-2.0
import { mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { toHex } from '@hourmark/sdk';
import { freshState, loadState, publicRecord, saveState, writePublicRecord } from '../src/store.js';
import { isNetworkName, networkConfig, privateStatePasswordFor, redactSecrets, walletSeedFor } from '../src/chain/config.js';
import { newStatePassword, newWalletSeed, writeWalletEnv } from '../src/secrets.js';
import { restrictToOwner, writeOwnerOnly } from '../src/owner-only.js';

const receipt = { circuit: 'claimDay' as const, txId: 't', txHash: 'h', blockHeight: 7, blockHash: 'b', at: 'now' };

describe('local state', () => {
  it('round-trips with bigints and bytes, owner-only on disk', () => {
    const root = mkdtempSync(join(tmpdir(), 'hourmark-'));
    const state = { ...freshState('local'), contractAddress: 'abc' };
    saveState(root, state);
    const again = loadState(root, 'local');
    expect(again.identities.factory.secretKey).toEqual(state.identities.factory.secretKey);
    expect(again.contractAddress).toBe('abc');
    if (process.platform !== 'win32') {
      expect(statSync(join(root, '.hourmark/local/state.json')).mode & 0o077).toBe(0);
    }
    expect(loadState(root, 'preprod').contractAddress).toBeUndefined();
  });

  it('never puts secrets or openings in the public record', () => {
    const root = mkdtempSync(join(tmpdir(), 'hourmark-'));
    const base = freshState('local');
    const state = {
      ...base,
      receipts: [receipt],
      claims: [{ date: '2026-11-16', claimId: 'cc', matchBps: 3412n, fullHours: 6n, receipt }],
    };
    const text = readFileSync(writePublicRecord(root, state), 'utf8');
    for (const role of ['operator', 'issuer', 'attestor', 'factory'] as const) {
      expect(text).not.toContain(toHex(state.identities[role].secretKey));
      expect(text).toContain(toHex(state.identities[role].publicKey));
    }
    expect(publicRecord(state).claims[0]).toMatchObject({ matchBps: 3412, fullHours: 6, txHash: 'h' });
  });
});

describe('network config', () => {
  const saved = { ...process.env };
  beforeEach(() => {
    delete process.env.HOURMARK_WALLET_SEED;
    delete process.env.HOURMARK_PRIVATE_STATE_PASSWORD;
    delete process.env.HOURMARK_LOCAL_HOST;
  });
  afterEach(() => {
    process.env = { ...saved };
  });

  it('uses the local genesis wallet and placeholder only on the local network', () => {
    const local = networkConfig('local');
    expect(local.indexer).toBe('http://127.0.0.1:18088/api/v4/graphql');
    expect(walletSeedFor(local)).toMatch(/^0+1$/);
    expect(privateStatePasswordFor(local).length).toBeGreaterThanOrEqual(16);
    const preview = networkConfig('preview');
    expect(() => walletSeedFor(preview)).toThrow('HOURMARK_WALLET_SEED');
    expect(() => privateStatePasswordFor(preview)).toThrow('HOURMARK_PRIVATE_STATE_PASSWORD');
  });

  it('validates secrets from the environment', () => {
    process.env.HOURMARK_WALLET_SEED = 'nothex';
    expect(() => walletSeedFor(networkConfig('preview'))).toThrow('32-128 hex');
    process.env.HOURMARK_WALLET_SEED = 'ab'.repeat(32);
    expect(walletSeedFor(networkConfig('preview'))).toBe('ab'.repeat(32));
    process.env.HOURMARK_PRIVATE_STATE_PASSWORD = 'short';
    expect(() => privateStatePasswordFor(networkConfig('preview'))).toThrow('16 characters');
    process.env.HOURMARK_LOCAL_HOST = '10.0.0.5';
    expect(networkConfig('local').node).toBe('http://10.0.0.5:19944');
    expect(isNetworkName('preprod')).toBe(true);
    expect(isNetworkName('preview')).toBe(true);
    expect(isNetworkName('mainnet')).toBe(false);
  });

  it('uses Midnight-hosted Preview and token-gated Blockfrost Preprod', () => {
    const preview = networkConfig('preview');
    expect(preview.networkId).toBe('preview');
    expect(preview.indexer).toBe('https://indexer.preview.midnight.network/api/v4/graphql');
    expect(preview.proofServer).toBe('http://127.0.0.1:6300');
    delete process.env.BLOCKFROST_PROJECT_ID;
    expect(() => networkConfig('preprod')).toThrow('BLOCKFROST_PROJECT_ID');
    process.env.BLOCKFROST_PROJECT_ID = 'nightmainnetABC';
    expect(() => networkConfig('preprod')).toThrow('starts with nightpreprod');
    process.env.BLOCKFROST_PROJECT_ID = 'nightpreprodTOKEN123';
    const preprod = networkConfig('preprod');
    expect(preprod.indexer).toBe('https://midnight-preprod.blockfrost.io/api/v0?project_id=nightpreprodTOKEN123');
    expect(preprod.nodeWS.startsWith('wss://rpc.midnight-preprod.blockfrost.io?project_id=')).toBe(true);
  });

  it('redacts Blockfrost tokens from anything printed', () => {
    const leaked = 'request to https://midnight-preprod.blockfrost.io/api/v0?project_id=nightpreprodSECRET1&x=1 failed';
    const clean = redactSecrets(leaked);
    expect(clean).not.toContain('SECRET1');
    expect(clean).toContain('project_id=REDACTED&x=1');
    expect(redactSecrets('token nightpreprodAbc123 here')).toBe('token nightpreprodREDACTED here');
    expect(redactSecrets('nothing to hide')).toBe('nothing to hide');
  });
});

describe('public record', () => {
  it('publishes only whitelisted receipt fields and redacts tokens', () => {
    const root = mkdtempSync(join(tmpdir(), 'hourmark-pub-'));
    const leaky = { ...receipt, providerUrl: 'https://x?project_id=nightpreprodLEAK' } as unknown as typeof receipt;
    const state = { ...freshState('local'), receipts: [leaky] };
    expect(Object.keys(publicRecord(state).transactions[0]!)).toEqual(['circuit', 'txId', 'txHash', 'blockHeight', 'blockHash', 'at']);
    const path = writePublicRecord(root, state, {
      doubleClaimAttempt: { date: '2026-11-16', refused: true, message: 'request to wss://x?project_id=nightpreprodLEAK2 failed' },
    });
    const text = readFileSync(path, 'utf8');
    expect(text).not.toContain('LEAK');
    expect(text).not.toContain(toHex(state.identities.factory.secretKey));
  });
});

describe('owner-only files', () => {
  it('writes atomically, refuses to overwrite in exclusive mode, and leaves POSIX to modes', () => {
    const dir = mkdtempSync(join(tmpdir(), 'hourmark-own-'));
    const path = join(dir, 'secret.txt');
    writeOwnerOnly(path, 'one');
    writeOwnerOnly(path, 'two');
    expect(readFileSync(path, 'utf8')).toBe('two');
    expect(() => writeOwnerOnly(path, 'three', 'wx')).toThrow();
    expect(restrictToOwner(path, 'linux')).toBeUndefined();
  });
});

describe('wallet env file', () => {
  it('writes a fresh seed and a valid password owner-only, and never overwrites', () => {
    const root = mkdtempSync(join(tmpdir(), 'hourmark-env-'));
    const path = writeWalletEnv(root, 'preview');
    const text = readFileSync(path, 'utf8');
    expect(text).toMatch(/^HOURMARK_WALLET_SEED=[0-9a-f]{64}$/m);
    const password = /^HOURMARK_PRIVATE_STATE_PASSWORD=(.+)$/m.exec(text)![1]!;
    expect(password.length).toBeGreaterThanOrEqual(16);
    expect(/[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password)).toBe(true);
    expect(text).not.toContain('BLOCKFROST_PROJECT_ID');
    expect(() => writeWalletEnv(root, 'preview')).toThrow('already exists');
    expect(readFileSync(writeWalletEnv(root, 'preprod'), 'utf8')).toContain('BLOCKFROST_PROJECT_ID=');
    expect(newWalletSeed()).not.toBe(newWalletSeed());
    expect(newStatePassword()).not.toBe(newStatePassword());
  });
});
