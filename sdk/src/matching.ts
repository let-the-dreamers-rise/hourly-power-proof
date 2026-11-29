// SPDX-License-Identifier: Apache-2.0
//
// Hourly matching, computed exactly as the claimDay circuit computes it:
//   matched[h] = min(load[h], certificate[h].bundleQuantityWh), or 0 with no certificate
//   matchBps   = floor(10000 * sum(matched) / sum(load))
//   fullHours  = count of hours where matched[h] == load[h]

import type { GranularCertificate } from '@hourmark/contract';
import { HourmarkInputError } from './errors.js';
import { HOURS_PER_DAY } from './meter.js';

export type HourlyMatch = {
  readonly matchedWh: readonly bigint[];
  readonly totalLoadWh: bigint;
  readonly totalMatchedWh: bigint;
  readonly matchBps: bigint;
  readonly fullHours: bigint;
};

const sum = (values: readonly bigint[]): bigint => values.reduce((a, b) => a + b, 0n);

export const computeHourlyMatch = (
  loadWh: readonly bigint[],
  certificates: readonly (GranularCertificate | null)[],
): HourlyMatch => {
  if (loadWh.length !== HOURS_PER_DAY || certificates.length !== HOURS_PER_DAY) {
    throw new HourmarkInputError(`need ${HOURS_PER_DAY} hours of load and certificate slots`);
  }
  const matchedWh = loadWh.map((load, h) => {
    const gc = certificates[h] ?? null;
    if (gc === null) return 0n;
    return load < gc.bundleQuantityWh ? load : gc.bundleQuantityWh;
  });
  const totalLoadWh = sum(loadWh);
  if (totalLoadWh === 0n) throw new HourmarkInputError('the day has no consumption', 'loadWh');
  const totalMatchedWh = sum(matchedWh);
  return {
    matchedWh,
    totalLoadWh,
    totalMatchedWh,
    matchBps: (totalMatchedWh * 10_000n) / totalLoadWh,
    fullHours: BigInt(matchedWh.filter((m, h) => m === loadWh[h]).length),
  };
};

/** "86.42%" from basis points. */
export const formatBps = (bps: bigint): string => `${bps / 100n}.${(bps % 100n).toString().padStart(2, '0')}%`;
