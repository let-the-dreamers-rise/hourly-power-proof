// SPDX-License-Identifier: Apache-2.0
//
// Selective disclosure. The factory hands an auditor the openings behind one
// public claim: the meter-day and the certificates it consumed. The auditor
// checks every opening against the public ledger, so the factory cannot show
// the auditor different numbers from the ones it proved on-chain. Nobody else
// sees the load curve.

import { isLeafAt, pureCircuits, type HeldCertificate, type Ledger, type MeterDay } from '@hourmark/contract';
import { readAuditPackage } from './audit-schema.js';
import { bytesEqual, stringifyTagged, toHex } from './codec.js';
import type { ClaimPlan } from './claim.js';
import { computeHourlyMatch, type HourlyMatch } from './matching.js';
import { HOURS_PER_DAY } from './meter.js';

export const AUDIT_PACKAGE_VERSION = 1;

export type AuditPackage = {
  readonly version: typeof AUDIT_PACKAGE_VERSION;
  readonly contractAddress: string;
  readonly claimId: string;
  readonly meterDay: MeterDay;
  readonly meterDayIndex: bigint;
  /** The certificates the claim consumed, in hour order. */
  readonly certificates: readonly HeldCertificate[];
};

export type AuditCheck = { readonly name: string; readonly ok: boolean; readonly detail: string };

export type AuditReport = {
  readonly ok: boolean;
  readonly checks: readonly AuditCheck[];
  /** Present when the openings were consistent enough to recompute. */
  readonly recomputed?: HourlyMatch;
};

export const exportAuditPackage = (plan: ClaimPlan, contractAddress: string): AuditPackage => ({
  version: AUDIT_PACKAGE_VERSION,
  contractAddress,
  claimId: toHex(plan.claimId),
  meterDay: plan.pendingClaim.meterDay,
  meterDayIndex: plan.pendingClaim.meterDayIndex,
  certificates: plan.pendingClaim.certificates.filter((c): c is HeldCertificate => c !== null),
});

export const serializeAuditPackage = (pkg: AuditPackage): string => stringifyTagged(pkg);
/** Parse an audit package file. Every field is validated; see audit-schema.ts. */
export const parseAuditPackage = (text: string): AuditPackage => readAuditPackage(text);

export type VerifyOptions = {
  /** The contract the auditor read the ledger from; the package must name it. */
  readonly contractAddress?: string;
};

const check = (name: string, ok: boolean, detail: string): AuditCheck => ({ name, ok, detail });

type Gc = HeldCertificate['certificate'];

/** The four checks for each certificate, and the hour slot it fills. */
const certificateChecks = (ledger: Ledger, pkg: AuditPackage, id: Uint8Array, claimant: Uint8Array) => {
  const slots: (Gc | null)[] = Array.from({ length: HOURS_PER_DAY }, () => null);
  const checks: AuditCheck[] = [];
  for (const held of pkg.certificates) {
    const gc = held.certificate;
    const offset = Number(gc.productionHour - pkg.meterDay.startHour);
    const label = `certificate at index ${held.treeIndex}`;
    const inDay = offset >= 0 && offset < HOURS_PER_DAY && slots[offset] === null;
    const nullifier = pureCircuits.certificateNullifier(gc);
    checks.push(
      check(`${label}: one per hour of this day`, inDay, `hour offset ${offset}`),
      check(`${label}: issued on ledger`, isLeafAt(ledger.certificates, held.treeIndex, pureCircuits.certificateLeaf(gc)), 'leaf found'),
      check(
        `${label}: consumed by this claim`,
        ledger.spent.member(nullifier) && bytesEqual(ledger.spent.lookup(nullifier), id),
        'nullifier points at this claim',
      ),
      check(`${label}: held by claimant`, bytesEqual(gc.accountHolder, claimant), 'account holder == claimant'),
    );
    if (inDay) slots[offset] = gc;
  }
  return { checks, slots };
};

const addressCheck = (pkg: AuditPackage, expected: string | undefined): AuditCheck[] =>
  expected === undefined
    ? []
    : [
        check(
          'package names this contract',
          pkg.contractAddress.toLowerCase() === expected.toLowerCase(),
          `contract ${pkg.contractAddress.slice(0, 16)}...`,
        ),
      ];

export const verifyAuditPackage = (ledger: Ledger, pkg: AuditPackage, options: VerifyOptions = {}): AuditReport => {
  const md = pkg.meterDay;
  const id = pureCircuits.claimId(md);
  const checks: AuditCheck[] = [
    check('package version', pkg.version === AUDIT_PACKAGE_VERSION, `version ${pkg.version}`),
    ...addressCheck(pkg, options.contractAddress),
    check('claim id matches meter-day', toHex(id) === pkg.claimId, `claim ${pkg.claimId.slice(0, 16)}...`),
    check(
      'meter-day attested on ledger',
      isLeafAt(ledger.meterDays, pkg.meterDayIndex, pureCircuits.meterDayLeaf(md)),
      `meter-day tree index ${pkg.meterDayIndex}`,
    ),
  ];

  if (!ledger.claims.member(id)) {
    return { ok: false, checks: [...checks, check('claim recorded on ledger', false, 'no claim with this id')] };
  }
  const record = ledger.claims.lookup(id);
  const certs = certificateChecks(ledger, pkg, id, record.claimant);
  const recomputed = computeHourlyMatch(md.loadWh, certs.slots);
  const all = [
    ...checks,
    check('claim recorded on ledger', true, `matchBps ${record.matchBps}, fullHours ${record.fullHours}`),
    check('claimant holds the meter-day', bytesEqual(record.claimant, md.accountHolder), 'claimant == meter-day holder'),
    check('period matches', record.startHour === md.startHour, `start hour ${record.startHour}`),
    ...certs.checks,
    check('match recomputes to the public figure', recomputed.matchBps === record.matchBps, `${recomputed.matchBps} bps`),
    check('full hours recompute to the public figure', recomputed.fullHours === record.fullHours, `${recomputed.fullHours} hours`),
  ];
  return { ok: all.every((c) => c.ok), checks: all, recomputed };
};
