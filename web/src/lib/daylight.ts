// SPDX-License-Identifier: Apache-2.0
//
// The figures the story page animates, derived from the demo week (real
// TEPCO-area solar, synthetic factory) with the claimDay circuit's rule:
//   matched[h] = min(load[h], certificate[h]), match = floor(10000 * matched / load).
// Energy stays in bigint Wh until the last moment.

export type HourDay = { readonly loadWh: readonly bigint[]; readonly certificateWh: readonly bigint[] };

export type DayFigures = {
  readonly certificateWh: readonly bigint[];
  readonly matchedWh: readonly bigint[];
  readonly matchBps: bigint;
  readonly fullHours: number;
};

export type WeekFigures = {
  readonly volumeBps: bigint;
  readonly hourlyBps: bigint;
  readonly days: readonly DayFigures[];
};

const HOURS = 24;

const sum = (xs: readonly bigint[]): bigint => xs.reduce((a, b) => a + b, 0n);
const min = (a: bigint, b: bigint): bigint => (a < b ? a : b);
const bps = (part: bigint, whole: bigint): bigint => (whole === 0n ? 0n : (part * 10_000n) / whole);
const share = (part: bigint, whole: bigint): number => Number(bps(part, whole)) / 10_000;
const matchedAt = (day: HourDay, h: number): bigint => min(day.loadWh[h] ?? 0n, day.certificateWh[h] ?? 0n);

/** Scale certificate output by a contract size in thousandths: 1000 is the PPA as modelled. */
export const scaleWh = (wh: bigint, permille: number): bigint => (wh * BigInt(Math.round(permille))) / 1000n;

export const dayFigures = (day: HourDay, permille = 1000): DayFigures => {
  const certificateWh = day.certificateWh.map((wh) => scaleWh(wh, permille));
  const matchedWh = day.loadWh.map((load, h) => min(load, certificateWh[h] ?? 0n));
  return {
    certificateWh,
    matchedWh,
    matchBps: bps(sum(matchedWh), sum(day.loadWh)),
    fullHours: matchedWh.filter((m, h) => m === day.loadWh[h]).length,
  };
};

/** The week by volume and hour by hour, at a given contract size. */
export const weekFigures = (days: readonly HourDay[], permille = 1000): WeekFigures => {
  const figures = days.map((d) => dayFigures(d, permille));
  const load = sum(days.flatMap((d) => d.loadWh));
  return {
    volumeBps: bps(sum(figures.flatMap((f) => f.certificateWh)), load),
    hourlyBps: bps(sum(figures.flatMap((f) => f.matchedWh)), load),
    days: figures,
  };
};

const hourTotals = (days: readonly HourDay[]) =>
  Array.from({ length: HOURS }, (_, h) => ({
    load: sum(days.map((d) => d.loadWh[h] ?? 0n)),
    matched: sum(days.map((d) => matchedAt(d, h))),
  }));

/** For each hour of the day, the share of that hour's load matched across the week, 0..1. */
export const hourOfDayShare = (days: readonly HourDay[]): number[] =>
  hourTotals(days).map((t) => share(t.matched, t.load));

/** The hourly figure as the clock passes: hours 0..h of every day, in basis points. */
export const runningHourlyBps = (days: readonly HourDay[]): bigint[] => {
  const totals = hourTotals(days);
  return totals.map((_, h) => {
    const upTo = totals.slice(0, h + 1);
    return bps(sum(upTo.map((t) => t.matched)), sum(upTo.map((t) => t.load)));
  });
};

/** 168 cells, first day 00:00 first: the share of each hour's load matched in that hour. */
export const weekHourShares = (days: readonly HourDay[]): number[] =>
  days.flatMap((d) => d.loadWh.map((load, h) => share(matchedAt(d, h), load)));

/** The hour under a point on the ring, given its offset from the centre. Midnight is at the top. */
export const hourAtAngle = (dx: number, dy: number): number => {
  const degrees = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const clockwise = ((degrees % 360) + 360) % 360;
  return Math.round(clockwise / (360 / HOURS)) % HOURS;
};
