// SPDX-License-Identifier: Apache-2.0
//
// A first sync with a public network replays its history and can take tens of
// minutes. A line every half minute says how far each wallet has got, so a
// long sync reads as progress rather than a hang.

import * as Rx from 'rxjs';

export const SYNC_REPORT_EVERY_MS = 30_000;

type IndexProgress = { readonly appliedIndex?: number | bigint; readonly highestRelevantWalletIndex?: number | bigint };
type IdProgress = { readonly appliedId?: number | bigint; readonly highestTransactionId?: number | bigint };

export type SyncView = {
  readonly shielded: { readonly progress: IndexProgress };
  readonly dust: { readonly progress: IndexProgress };
  readonly unshielded: { readonly progress: IdProgress };
  readonly isSynced: boolean;
};

const percent = (done: number | bigint | undefined, total: number | bigint | undefined): string => {
  const d = Number(done ?? 0);
  const t = Number(total ?? 0);
  if (t <= 0) return 'starting';
  return `${Math.min(100, Math.floor((d / t) * 100))}%`;
};

/** One line: each wallet's share of the history it has applied, and the heap in use. */
export const describeSync = (state: SyncView, heapBytes: number, elapsedMs: number): string => {
  const parts = [
    `shielded ${percent(state.shielded.progress.appliedIndex, state.shielded.progress.highestRelevantWalletIndex)}`,
    `dust ${percent(state.dust.progress.appliedIndex, state.dust.progress.highestRelevantWalletIndex)}`,
    `unshielded ${percent(state.unshielded.progress.appliedId, state.unshielded.progress.highestTransactionId)}`,
    `heap ${Math.round(heapBytes / 1_048_576)} MB`,
  ];
  return `sync ${Math.round(elapsedMs / 1000)} s: ${parts.join(', ')}${state.isSynced ? ' (synced)' : ''}`;
};

/**
 * Log sync progress on every interval, repeating the latest state when nothing
 * new has arrived (a stalled sync is when a heartbeat matters most), until the
 * wallet is synced or the returned stop is called.
 */
export const reportSyncProgress = (
  states: Rx.Observable<SyncView>,
  log: (message: string) => void,
  everyMs = SYNC_REPORT_EVERY_MS,
): (() => void) => {
  const started = Date.now();
  const sub = Rx.interval(everyMs)
    .pipe(
      Rx.withLatestFrom(states),
      Rx.map(([, s]) => s),
      Rx.takeWhile((s) => !s.isSynced, true),
    )
    .subscribe({
      next: (s) => log(describeSync(s, process.memoryUsage().heapUsed, Date.now() - started)),
      // The caller awaits the same wallet stream and reports its failure; this
      // reporter only stops talking.
      error: () => undefined,
    });
  return () => sub.unsubscribe();
};
