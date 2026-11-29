// SPDX-License-Identifier: Apache-2.0
// Display formatting. Energy stays in bigint Wh until the last moment.

import { toHex } from '@hourmark/sdk';

const WH_PER_MWH = 1_000_000;
const WH_PER_KWH = 1_000;

export const toMwh = (wh: bigint): number => Number(wh) / WH_PER_MWH;

/** "2.41 MWh" at or above 1 MWh, "812 kWh" below. */
export const formatEnergy = (wh: bigint): string =>
  wh >= BigInt(WH_PER_MWH) ? `${toMwh(wh).toFixed(2)} MWh` : `${Math.round(Number(wh) / WH_PER_KWH)} kWh`;

export const hourLabel = (hour: number): string => `${String(hour).padStart(2, '0')}:00`;

// Spelled out rather than Intl, whose punctuation differs between ICU builds.
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const utcDate = (isoDate: string): Date => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`not a date: ${isoDate}`);
  return d;
};

/** "Mon 16 Nov" */
export const dayLabel = (isoDate: string): string => {
  const d = utcDate(isoDate);
  return `${WEEKDAYS[d.getUTCDay()]!.slice(0, 3)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]!.slice(0, 3)}`;
};

/** "Monday 16 November 2026" */
export const longDayLabel = (isoDate: string): string => {
  const d = utcDate(isoDate);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** Leading hex characters of a key, hash or commitment, with an ellipsis. */
export const shortHex = (value: Uint8Array | string, chars = 10): string => {
  const hex = typeof value === 'string' ? value.replace(/^0x/, '') : toHex(value);
  return hex.length <= chars ? hex : `${hex.slice(0, chars)}…`;
};

export const formatMs = (ms: number): string => (ms < 1000 ? `${Math.max(1, Math.round(ms))} ms` : `${(ms / 1000).toFixed(1)} s`);

/** The visitor's local wall-clock time, "09:05:07". */
export const clockTime = (epochMs: number): string => {
  const d = new Date(epochMs);
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
};

/** 4478n basis points as a number of percent, 44.78. */
export const bpsToPercent = (bps: bigint): number => Number(bps) / 100;
