// SPDX-License-Identifier: Apache-2.0
import * as Rx from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { describeSync, reportSyncProgress, type SyncView } from '../src/chain/sync-progress.js';

const view = (shielded: [number, number], dust: [number, number], unshielded: [bigint, bigint], isSynced = false): SyncView => ({
  shielded: { progress: { appliedIndex: shielded[0], highestRelevantWalletIndex: shielded[1] } },
  dust: { progress: { appliedIndex: dust[0], highestRelevantWalletIndex: dust[1] } },
  unshielded: { progress: { appliedId: unshielded[0], highestTransactionId: unshielded[1] } },
  isSynced,
});

describe('describeSync', () => {
  it('gives each wallet its share of the history applied, and the heap', () => {
    const line = describeSync(view([11_879, 175_720], [399, 175_725], [3n, 4n]), 512 * 1_048_576, 61_400);
    expect(line).toBe('sync 61 s: shielded 6%, dust 0%, unshielded 75%, heap 512 MB');
  });

  it('says a wallet is starting before it knows how far it has to go', () => {
    expect(describeSync(view([0, 0], [0, 0], [0n, 0n]), 0, 0)).toBe(
      'sync 0 s: shielded starting, dust starting, unshielded starting, heap 0 MB',
    );
  });

  it('treats a wallet that has reported no progress yet as starting', () => {
    const blank: SyncView = { shielded: { progress: {} }, dust: { progress: {} }, unshielded: { progress: {} }, isSynced: false };
    expect(describeSync(blank, 0, 0)).toBe('sync 0 s: shielded starting, dust starting, unshielded starting, heap 0 MB');
  });

  it('never reports more than 100%, and marks a finished sync', () => {
    expect(describeSync(view([9, 8], [8, 8], [5n, 5n], true), 0, 1_000)).toBe(
      'sync 1 s: shielded 100%, dust 100%, unshielded 100%, heap 0 MB (synced)',
    );
  });
});

describe('reportSyncProgress', () => {
  it('logs on each interval and stops after the synced state', () => {
    vi.useFakeTimers();
    try {
      const states = new Rx.Subject<SyncView>();
      const log = vi.fn();
      const stop = reportSyncProgress(states, log, 1_000);
      states.next(view([1, 4], [1, 4], [1n, 4n]));
      vi.advanceTimersByTime(1_000);
      states.next(view([4, 4], [4, 4], [4n, 4n], true));
      vi.advanceTimersByTime(1_000);
      states.next(view([4, 4], [4, 4], [4n, 4n], true));
      vi.advanceTimersByTime(5_000);
      expect(log).toHaveBeenCalledTimes(2);
      expect(log.mock.calls[0]?.[0]).toMatch(/shielded 25%/);
      expect(log.mock.calls[1]?.[0]).toMatch(/\(synced\)$/);
      stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it('repeats the latest state while the sync is stalled', () => {
    vi.useFakeTimers();
    try {
      const states = new Rx.Subject<SyncView>();
      const log = vi.fn();
      const stop = reportSyncProgress(states, log, 1_000);
      states.next(view([2, 4], [1, 4], [4n, 4n]));
      vi.advanceTimersByTime(3_000);
      expect(log).toHaveBeenCalledTimes(3);
      expect(log.mock.calls.every(([line]) => String(line).includes('shielded 50%'))).toBe(true);
      stop();
    } finally {
      vi.useRealTimers();
    }
  });

  it('stays quiet when the wallet stream fails, and can be stopped early', () => {
    vi.useFakeTimers();
    try {
      const states = new Rx.Subject<SyncView>();
      const log = vi.fn();
      const stop = reportSyncProgress(states, log, 1_000);
      stop();
      states.next(view([1, 4], [1, 4], [1n, 4n]));
      vi.advanceTimersByTime(2_000);
      expect(log).not.toHaveBeenCalled();
      const failing = reportSyncProgress(Rx.throwError(() => new Error('socket closed')), log, 1_000);
      vi.advanceTimersByTime(2_000);
      expect(log).not.toHaveBeenCalled();
      failing();
    } finally {
      vi.useRealTimers();
    }
  });
});
