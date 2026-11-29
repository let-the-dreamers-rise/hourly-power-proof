// SPDX-License-Identifier: Apache-2.0
//
// The numbers behind the pitch: over the demo week the PPA's certificates
// cover 100% of the factory's consumption by volume, but far less hour by hour.

import { EnergySource, type GranularCertificate } from '@hourmark/contract';
import { computeHourlyMatch, dayStartHour, parseMeterCsv, type HourlyMatch } from '@hourmark/sdk';
import { DEMO_DATES, meterCsv, ppaHours, ppaShare, type GridHalfHour } from './data.js';

export type StoryDay = {
  readonly date: string;
  readonly loadWh: readonly bigint[];
  /** Certificate Wh per hour, 0 where the PPA produced nothing. */
  readonly certificateWh: readonly bigint[];
  readonly match: HourlyMatch;
};

export type Story = {
  readonly share: number;
  readonly days: readonly StoryDay[];
  /** Week certificate volume over week consumption, basis points. */
  readonly volumeBps: bigint;
  /** Week hourly-matched energy over week consumption, basis points. */
  readonly hourlyBps: bigint;
};

const ZERO32 = new Uint8Array(32);

const placeholder = (hour: bigint, wh: bigint): GranularCertificate => ({
  issuer: ZERO32,
  productionDevice: ZERO32,
  energySource: EnergySource.solar,
  productionHour: hour,
  bundleQuantityWh: wh,
  accountHolder: ZERO32,
  bundleSecret: ZERO32,
});

export const storyDay = (grid: readonly GridHalfHour[], date: string, share: number): StoryDay => {
  const loadWh = parseMeterCsv(meterCsv(date), date).loadWh;
  const byHour = new Map(ppaHours(grid, date, share).map((h) => [h.hour, h.wh]));
  const certificateWh = Array.from({ length: 24 }, (_, h) => byHour.get(h) ?? 0n);
  const start = dayStartHour(date);
  const slots = certificateWh.map((wh, h) => (wh > 0n ? placeholder(start + BigInt(h), wh) : null));
  return { date, loadWh, certificateWh, match: computeHourlyMatch(loadWh, slots) };
};

const sum = (xs: readonly bigint[]): bigint => xs.reduce((a, b) => a + b, 0n);

export const buildStory = (grid: readonly GridHalfHour[]): Story => {
  const share = ppaShare(grid);
  const days = DEMO_DATES.map((d) => storyDay(grid, d, share));
  const load = sum(days.map((d) => d.match.totalLoadWh));
  const certs = sum(days.flatMap((d) => d.certificateWh));
  const matched = sum(days.map((d) => d.match.totalMatchedWh));
  return { share, days, volumeBps: (certs * 10_000n) / load, hourlyBps: (matched * 10_000n) / load };
};
