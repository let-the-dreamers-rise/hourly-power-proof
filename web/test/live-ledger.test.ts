// SPDX-License-Identifier: Apache-2.0
// A real contract state, captured from the local Midnight indexer after the
// two-day scenario run, decoded the way the page decodes it.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodeContractAction, fetchLiveLedger, LIVE_INDEXERS } from '../src/live/liveLedger';

const fixture = JSON.parse(readFileSync(resolve(process.cwd(), 'test', 'fixtures', 'local-contract-action.json'), 'utf8'));

const decodeContractActionError = (body: unknown): string => {
  try {
    decodeContractAction(body);
  } catch (error) {
    return (error as Error).message;
  }
  throw new Error('expected a decode error');
};

const respond = (status: number, body: unknown): typeof fetch =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

describe('live ledger', () => {
  it('decodes the on-chain state of the scenario run', () => {
    const live = decodeContractAction(fixture);
    expect(live.view.certificatesIssued).toBe('22');
    expect(live.view.claims.map((c) => [c.date, c.match])).toEqual([
      ['2026-11-16', '44.78%'],
      ['2026-11-17', '9.61%'],
    ]);
    expect(live.view.nullifiers).toHaveLength(48);
    expect(live.blockHeight).toBeGreaterThan(0);
    expect(live.lastTxHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('fetches with a GraphQL POST and reports indexer failures plainly', async () => {
    let sent: RequestInit | undefined;
    const spy: typeof fetch = (async (_url: unknown, init?: RequestInit) => {
      sent = init;
      return new Response(JSON.stringify(fixture), { status: 200 });
    }) as typeof fetch;
    const live = await fetchLiveLedger('http://indexer.test/graphql', 'ab'.repeat(32), { fetchFn: spy });
    expect(live.view.claims).toHaveLength(2);
    expect(JSON.parse(String(sent?.body)).variables.address).toBe('ab'.repeat(32));

    const answer = (status: number, body: unknown) => fetchLiveLedger('u', 'a', { fetchFn: respond(status, body) });
    await expect(answer(503, {})).rejects.toThrow('answered 503');
    await expect(answer(200, { data: { contractAction: null } })).rejects.toThrow('no contract');
    await expect(answer(200, { errors: [{ message: 'bad address' }] })).rejects.toThrow('bad address');
  });

  it('treats whatever the indexer sends as untrusted', async () => {
    const action = fixture.data.contractAction;
    const shaped = (patch: object) => ({ data: { contractAction: { ...action, ...patch } } });
    const malformed = [
      shaped({ state: 'zz' }),
      shaped({ state: 42 }),
      shaped({ transaction: undefined }),
      shaped({ transaction: { hash: 'not-a-hash', block: { height: 1 } } }),
      shaped({ transaction: { ...action.transaction, block: { height: -1 } } }),
      shaped({ transaction: { ...action.transaction, block: {} } }),
    ];
    for (const body of malformed) expect(() => decodeContractAction(body)).toThrow('malformed');
    expect(() => decodeContractAction('nope')).toThrow('unexpected response');
    expect(() => decodeContractAction(shaped({ state: 'abcd' }))).toThrow('could not decode');

    const long = decodeContractActionError({ errors: [{ message: 'x'.repeat(5000) }] });
    expect(long.length).toBeLessThan(260);
    expect(decodeContractActionError({ errors: [{}] })).toContain('unknown error');

    const notJson: typeof fetch = (async () => new Response('<html>', { status: 200 })) as typeof fetch;
    await expect(fetchLiveLedger('u', 'a', { fetchFn: notJson })).rejects.toThrow('did not return JSON');
    const offline: typeof fetch = (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch;
    await expect(fetchLiveLedger('u', 'a', { fetchFn: offline })).rejects.toThrow('could not be reached');
  });

  it('only lists token-free indexers', () => {
    expect(Object.keys(LIVE_INDEXERS)).toEqual(['preview']);
    for (const url of Object.values(LIVE_INDEXERS)) expect(url).not.toContain('project_id');
  });
});
