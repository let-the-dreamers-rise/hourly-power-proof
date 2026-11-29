// SPDX-License-Identifier: Apache-2.0
//
// Meter data adapter. Japanese smart meters report consumption in 30-minute
// kWh intervals; other utilities export hourly. Both become 24 hourly Wh values
// for one local day. Parsing is exact (decimal strings, no floating point).

import { randomBytes32, type MeterDay } from '@hourmark/contract';
import { sha256Utf8 } from './codec.js';
import { HourmarkInputError } from './errors.js';
import { dayStartHour, MS_PER_HOUR } from './time.js';

export const HOURS_PER_DAY = 24;
const MAX_UINT32 = 2n ** 32n - 1n;

export type MeterReadings = {
  readonly startHour: bigint;
  readonly loadWh: readonly bigint[];
  readonly intervalMinutes: 30 | 60;
};

/** "12.345" kWh -> 12345 Wh exactly. More than 3 decimals is refused, not rounded. */
export const kwhToWh = (text: string, field = 'kwh'): bigint => {
  const match = /^(\d+)(?:\.(\d{1,3}))?$/.exec(text.trim());
  if (!match) throw new HourmarkInputError(`"${text}" is not a non-negative kWh value with at most 3 decimals`, field);
  const [, whole, frac = ''] = match;
  return BigInt(whole!) * 1000n + BigInt(frac.padEnd(3, '0'));
};

const parseRows = (text: string): { header: string[]; rows: string[][] } => {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  const [first, ...rest] = lines;
  if (!first) throw new HourmarkInputError('meter file is empty');
  return { header: first.split(',').map((h) => h.trim().toLowerCase()), rows: rest.map((l) => l.split(',')) };
};

/**
 * Parse a meter CSV for one local day. Columns: `interval_start` (ISO 8601 with
 * offset) and either `kwh` or `wh`. Intervals must be 30 or 60 minutes,
 * contiguous, and cover the whole day exactly once.
 */
export const parseMeterCsv = (text: string, date: string, utcOffsetHours = 9): MeterReadings => {
  const { header, rows } = parseRows(text);
  const tsCol = header.indexOf('interval_start');
  const kwhCol = header.indexOf('kwh');
  const whCol = header.indexOf('wh');
  if (tsCol < 0 || (kwhCol < 0 && whCol < 0)) {
    throw new HourmarkInputError('header must have interval_start and kwh (or wh)', 'meter csv');
  }
  const intervalMinutes = rows.length === 48 ? 30 : rows.length === 24 ? 60 : null;
  if (intervalMinutes === null) {
    throw new HourmarkInputError(`expected 24 hourly or 48 half-hourly rows, got ${rows.length}`, 'meter csv');
  }
  const startHour = dayStartHour(date, utcOffsetHours);
  const dayStartMs = Number(startHour) * MS_PER_HOUR;
  const stepMs = intervalMinutes * 60_000;

  const perInterval = rows.map((cells, i) => {
    const at = new Date((cells[tsCol] ?? '').trim());
    if (Number.isNaN(at.getTime())) throw new HourmarkInputError(`row ${i + 2}: bad interval_start`, 'meter csv');
    if (at.getTime() !== dayStartMs + i * stepMs) {
      throw new HourmarkInputError(`row ${i + 2}: expected interval ${new Date(dayStartMs + i * stepMs).toISOString()}`, 'meter csv');
    }
    const raw = (cells[kwhCol >= 0 ? kwhCol : whCol] ?? '').trim();
    if (kwhCol >= 0) return kwhToWh(raw, `row ${i + 2}`);
    if (!/^\d+$/.test(raw)) throw new HourmarkInputError(`"${raw}" is not a whole number of Wh`, `row ${i + 2}`);
    return BigInt(raw);
  });

  const perHour = intervalMinutes === 60 ? perInterval : perInterval.filter((_, i) => i % 2 === 0).map((v, h) => v + perInterval[h * 2 + 1]!);
  perHour.forEach((wh, h) => {
    if (wh > MAX_UINT32) throw new HourmarkInputError(`hour ${h} exceeds ${MAX_UINT32} Wh`, 'meter csv');
  });
  return { startHour, loadWh: perHour, intervalMinutes };
};

/** The attested record. The supply point ID is hashed; the salt makes the commitment hiding. */
export const buildMeterDay = async (
  readings: MeterReadings,
  accountHolder: Uint8Array,
  supplyPointId: string,
): Promise<MeterDay> => {
  if (readings.loadWh.length !== HOURS_PER_DAY) throw new HourmarkInputError('need 24 hourly values', 'loadWh');
  return {
    meteringPoint: await sha256Utf8(supplyPointId),
    accountHolder,
    startHour: readings.startHour,
    loadWh: [...readings.loadWh],
    salt: randomBytes32(),
  };
};
