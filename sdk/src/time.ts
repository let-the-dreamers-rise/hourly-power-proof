// SPDX-License-Identifier: Apache-2.0
//
// The contract counts time in whole hours since the Unix epoch (UTC). A claim
// covers one local day, which for Japan (JST, UTC+9) starts at 15:00 UTC.

import { HourmarkInputError } from './errors.js';

export const MS_PER_HOUR = 3_600_000;
export const JST_OFFSET_HOURS = 9;

export const hourIndexFromDate = (date: Date): bigint => {
  const ms = date.getTime();
  if (!Number.isFinite(ms)) throw new HourmarkInputError('invalid date');
  if (ms % MS_PER_HOUR !== 0) throw new HourmarkInputError(`${date.toISOString()} is not on an hour boundary`);
  return BigInt(ms / MS_PER_HOUR);
};

export const dateFromHourIndex = (hour: bigint): Date => new Date(Number(hour) * MS_PER_HOUR);

/** First hour of a local calendar day, e.g. dayStartHour('2026-11-20') for JST. */
export const dayStartHour = (isoDate: string, utcOffsetHours = JST_OFFSET_HOURS): bigint => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new HourmarkInputError('expected YYYY-MM-DD', 'date');
  const [, y, m, d] = match;
  const utc = Date.UTC(Number(y), Number(m) - 1, Number(d), -utcOffsetHours);
  return BigInt(utc / MS_PER_HOUR);
};

/** Local calendar date (YYYY-MM-DD) of a day that starts at `startHour`. */
export const localDate = (startHour: bigint, utcOffsetHours = JST_OFFSET_HOURS): string =>
  new Date((Number(startHour) + utcOffsetHours) * MS_PER_HOUR).toISOString().slice(0, 10);
