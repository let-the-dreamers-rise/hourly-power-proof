// SPDX-License-Identifier: Apache-2.0
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveContract } from '../src/audit-target.js';

const A = 'ab'.repeat(32);
const B = 'CD'.repeat(32);
const roots: string[] = [];

const rootWith = (records: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'hourmark-target-'));
  roots.push(root);
  mkdirSync(join(root, 'deployments'));
  for (const [network, text] of Object.entries(records)) writeFileSync(join(root, 'deployments', `${network}.json`), text);
  return root;
};

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('audit target', () => {
  it('uses the public record of the run by default', () => {
    const root = rootWith({ preview: JSON.stringify({ network: 'preview', contractAddress: A }) });
    expect(resolveContract(root, 'preview')).toEqual({ address: A, source: 'deployments/preview.json' });
  });

  it('lets --contract win, normalised to lower case', () => {
    const root = rootWith({ preview: JSON.stringify({ contractAddress: A }) });
    expect(resolveContract(root, 'preview', B)).toEqual({ address: B.toLowerCase(), source: '--contract' });
    expect(resolveContract(root, 'preview', B, 'local state')).toMatchObject({ source: 'local state' });
  });

  it('never falls back to the package: with no record and no flag it refuses', () => {
    expect(() => resolveContract(rootWith({}), 'preprod')).toThrow('pass --contract');
    expect(() => resolveContract(rootWith({ preprod: JSON.stringify({ contractAddress: null }) }), 'preprod')).toThrow(
      'pass --contract',
    );
  });

  it('rejects malformed addresses and records', () => {
    expect(() => resolveContract(rootWith({}), 'preview', 'abc')).toThrow('64 characters');
    expect(() => resolveContract(rootWith({ preview: '{' }), 'preview')).toThrow('not valid JSON');
  });
});
