// SPDX-License-Identifier: Apache-2.0
//
// Turn a meter-day and a pile of held certificates into a claim the circuit
// will accept. Preflight runs the circuit's checks off-chain first, so a
// factory never spends proving time (about a minute) on a claim that fails.

import {
  isLeafAt,
  pureCircuits,
  type GranularCertificate,
  type HeldCertificate,
  type Ledger,
  type MeterDay,
  type PendingClaim,
} from '@hourmark/contract';
import { bytesEqual } from './codec.js';
import { RENEWABLE_SOURCES, energySourceName } from './energytag.js';
import { computeHourlyMatch, type HourlyMatch } from './matching.js';
import { HOURS_PER_DAY } from './meter.js';

export type UnusedReason = 'other-day' | 'other-holder' | 'not-renewable' | 'smaller-duplicate' | 'already-claimed';

export type ClaimPlan = {
  readonly pendingClaim: PendingClaim;
  readonly claimId: Uint8Array;
  readonly startHour: bigint;
  readonly match: HourlyMatch;
  readonly unused: readonly { readonly held: HeldCertificate; readonly reason: UnusedReason }[];
};

export type PlanInput = {
  readonly meterDay: MeterDay;
  readonly meterDayIndex: bigint;
  readonly holdings: readonly HeldCertificate[];
  /** When given, certificates already spent on this ledger are left out. */
  readonly ledger?: Ledger;
};

const isRenewable = (gc: GranularCertificate): boolean => RENEWABLE_SOURCES.includes(energySourceName(gc.energySource));

/** Pick at most one certificate per hour: the largest eligible bundle. */
export const planClaim = ({ meterDay, meterDayIndex, holdings, ledger }: PlanInput): ClaimPlan => {
  const start = meterDay.startHour;
  const unused: { held: HeldCertificate; reason: UnusedReason }[] = [];
  const slots: (HeldCertificate | null)[] = Array.from({ length: HOURS_PER_DAY }, () => null);

  for (const held of holdings) {
    const gc = held.certificate;
    const offset = gc.productionHour - start;
    const reason: UnusedReason | null =
      offset < 0n || offset >= BigInt(HOURS_PER_DAY)
        ? 'other-day'
        : !bytesEqual(gc.accountHolder, meterDay.accountHolder)
          ? 'other-holder'
          : !isRenewable(gc)
            ? 'not-renewable'
            : ledger?.spent.member(pureCircuits.certificateNullifier(gc))
              ? 'already-claimed'
              : null;
    if (reason) {
      unused.push({ held, reason });
      continue;
    }
    const h = Number(offset);
    const current = slots[h] ?? null;
    if (current === null || gc.bundleQuantityWh > current.certificate.bundleQuantityWh) {
      if (current) unused.push({ held: current, reason: 'smaller-duplicate' });
      slots[h] = held;
    } else {
      unused.push({ held, reason: 'smaller-duplicate' });
    }
  }

  const match = computeHourlyMatch(
    meterDay.loadWh,
    slots.map((s) => s?.certificate ?? null),
  );
  return {
    pendingClaim: { meterDay, meterDayIndex, certificates: slots },
    claimId: pureCircuits.claimId(meterDay),
    startHour: start,
    match,
    unused,
  };
};

export type PreflightProblem = { readonly check: string; readonly detail: string };

/** The circuit's ledger-dependent checks, run against a ledger snapshot. Empty means go. */
export const preflightClaim = (plan: ClaimPlan, ledger: Ledger): PreflightProblem[] => {
  const problems: PreflightProblem[] = [];
  const { meterDay, meterDayIndex, certificates } = plan.pendingClaim;
  if (!isLeafAt(ledger.meterDays, meterDayIndex, pureCircuits.meterDayLeaf(meterDay))) {
    problems.push({ check: 'meter-day attested', detail: `no attested meter-day at index ${meterDayIndex}` });
  }
  if (ledger.claims.member(plan.claimId)) {
    problems.push({ check: 'meter-day unclaimed', detail: 'this meter-day was already claimed' });
  }
  certificates.forEach((held, h) => {
    if (!held) return;
    if (!isLeafAt(ledger.certificates, held.treeIndex, pureCircuits.certificateLeaf(held.certificate))) {
      problems.push({ check: 'certificate issued', detail: `hour ${h}: no issued certificate at index ${held.treeIndex}` });
    }
    if (ledger.spent.member(pureCircuits.certificateNullifier(held.certificate))) {
      problems.push({ check: 'certificate unclaimed', detail: `hour ${h}: certificate already claimed` });
    }
  });
  return problems;
};
