// @vitest-environment happy-dom
// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLiveLedger } from '../src/live/useLiveLedger';

const fixture = readFileSync(resolve(process.cwd(), 'test', 'fixtures', 'local-contract-action.json'), 'utf8');
const ADDRESS = 'ab'.repeat(32);

/** A fetch whose answer the test switches between calls, counting the calls. */
const switchable = () => {
  let status = 200;
  let calls = 0;
  const fetchFn = (async () => {
    calls += 1;
    return new Response(fixture, { status });
  }) as typeof fetch;
  return { fetchFn, fail: (code: number) => (status = code), calls: () => calls };
};

/** A fetch that answers only when the test says so, and honours abort. */
const deferred = () => {
  const pending: { resolve: (r: Response) => void; signal?: AbortSignal | null }[] = [];
  const fetchFn = ((_url: unknown, init?: RequestInit) =>
    new Promise<Response>((resolve, reject) => {
      pending.push({ resolve, signal: init?.signal });
      init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
    })) as typeof fetch;
  return { fetchFn, pending };
};

describe('useLiveLedger', () => {
  it('loads on mount, then keeps the last good read when a refresh fails', async () => {
    const net = switchable();
    const { result } = renderHook(() => useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: net.fetchFn }));
    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    const ready = result.current.state;
    expect(ready.status === 'ready' && ready.data.view.claims).toHaveLength(2);
    const readAt = ready.at;

    net.fail(502);
    await act(async () => {
      await result.current.refresh();
    });
    const failed = result.current.state;
    expect(failed.status).toBe('error');
    expect(failed.status === 'error' && failed.message).toContain('502');
    expect(failed.status === 'error' && failed.last?.view.claims).toHaveLength(2);
    expect(failed.at).toBe(readAt);
  });

  it('reports an error with nothing to fall back on', async () => {
    const net = switchable();
    net.fail(500);
    const { result } = renderHook(() => useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: net.fetchFn }));
    await waitFor(() => expect(result.current.state.status).toBe('error'));
    const failed = result.current.state;
    expect(failed.status === 'error' && failed.last).toBeUndefined();
  });

  it('does not refetch when a new fetch function arrives on each render', async () => {
    const net = switchable();
    const { result, rerender } = renderHook(() =>
      useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: (...args) => net.fetchFn(...args) }),
    );
    await waitFor(() => expect(result.current.state.status).toBe('ready'));
    rerender();
    rerender();
    await new Promise((r) => setTimeout(r, 20));
    expect(net.calls()).toBe(1);
  });

  it('lets a newer read win over an older one that answers late', async () => {
    const net = deferred();
    const { result } = renderHook(() => useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: net.fetchFn }));
    await waitFor(() => expect(net.pending).toHaveLength(1));
    let second: Promise<void> | undefined;
    act(() => {
      second = result.current.refresh();
    });
    await waitFor(() => expect(net.pending).toHaveLength(2));
    expect(net.pending[0]!.signal?.aborted).toBe(true);
    await act(async () => {
      net.pending[1]!.resolve(new Response(fixture, { status: 200 }));
      await second;
    });
    expect(result.current.state.status).toBe('ready');
  });

  it('aborts the read in flight on unmount and stays quiet afterwards', async () => {
    const net = deferred();
    const { unmount } = renderHook(() => useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: net.fetchFn }));
    await waitFor(() => expect(net.pending).toHaveLength(1));
    unmount();
    expect(net.pending[0]!.signal?.aborted).toBe(true);
  });

  it('gives up on an indexer that never answers', async () => {
    const net = deferred();
    const { result } = renderHook(() =>
      useLiveLedger('http://indexer.test', ADDRESS, { fetchFn: net.fetchFn, timeoutMs: 30 }),
    );
    await waitFor(() => expect(result.current.state.status).toBe('error'));
    const failed = result.current.state;
    expect(failed.status === 'error' && failed.message).toBe('the indexer did not answer within 30 ms');
  });
});
