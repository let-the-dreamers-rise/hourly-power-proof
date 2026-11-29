// SPDX-License-Identifier: Apache-2.0
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLiveLedger, type LiveLedger } from './liveLedger';

export type LiveState =
  | { readonly status: 'loading'; readonly last?: LiveLedger; readonly at?: number }
  | { readonly status: 'ready'; readonly data: LiveLedger; readonly at: number }
  | { readonly status: 'error'; readonly message: string; readonly last?: LiveLedger; readonly at?: number };

type Last = { readonly last?: LiveLedger; readonly at?: number };

/** The most recent good read, carried through loading and error states. */
const lastOf = (s: LiveState): Last => {
  if (s.status === 'ready') return { last: s.data, at: s.at };
  return s.last && s.at !== undefined ? { last: s.last, at: s.at } : {};
};

type Options = { readonly fetchFn?: typeof fetch; readonly timeoutMs?: number };

/**
 * Read once on mount and on demand. A newer request aborts and replaces an
 * older one, and nothing updates after unmount. The fetch function is read
 * through a ref, so passing a new one each render does not refetch.
 */
export const useLiveLedger = (indexer: string, address: string, options: Options = {}) => {
  const [state, setState] = useState<LiveState>({ status: 'loading' });
  const request = useRef(0);
  const inFlight = useRef<AbortController | null>(null);
  const opts = useRef(options);
  opts.current = options;

  const refresh = useCallback(async () => {
    inFlight.current?.abort();
    const ctrl = new AbortController();
    inFlight.current = ctrl;
    const id = ++request.current;
    setState((s) => ({ status: 'loading', ...lastOf(s) }));
    try {
      const data = await fetchLiveLedger(indexer, address, { ...opts.current, signal: ctrl.signal });
      if (id === request.current) setState({ status: 'ready', data, at: Date.now() });
    } catch (error) {
      if (id !== request.current) return;
      const message = error instanceof Error ? error.message : String(error);
      setState((s) => ({ status: 'error', message, ...lastOf(s) }));
    }
  }, [indexer, address]);

  useEffect(() => {
    void refresh();
    return () => {
      request.current += 1;
      inFlight.current?.abort();
    };
  }, [refresh]);

  return { state, refresh };
};
