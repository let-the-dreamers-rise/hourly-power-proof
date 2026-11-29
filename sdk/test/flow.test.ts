// SPDX-License-Identifier: Apache-2.0
// End to end through the SDK, against the in-memory ledger: meter CSV and GC
// bundles in, an accepted claim and a verified audit package out.
import { describe, expect, it } from 'vitest';
import { EnergySource, randomBytes32, type GranularCertificate } from '@hourmark/contract';
import {
  buildMeterDay,
  computeHourlyMatch,
  dayStartHour,
  exportAuditPackage,
  parseAuditPackage,
  parseMeterCsv,
  planClaim,
  preflightClaim,
  serializeAuditPackage,
  verifyAuditPackage,
  HourmarkInputError,
} from '../src/index.js';
import { attestor, factory, halfHourCsv, issue, issuer, ok, ps, registry, seeded } from './helpers.js';

const START = dayStartHour('2026-11-20');

const gc = (hour: number, wh: bigint, overrides: Partial<GranularCertificate> = {}): GranularCertificate => ({
  issuer: issuer.publicKey,
  productionDevice: new Uint8Array(32).fill(1),
  energySource: EnergySource.solar,
  productionHour: START + BigInt(hour),
  bundleQuantityWh: wh,
  accountHolder: factory.publicKey,
  bundleSecret: randomBytes32(),
  ...overrides,
});

const scenario = async () => {
  const readings = parseMeterCsv(halfHourCsv(), '2026-11-20');
  const meterDay = await buildMeterDay(readings, factory.publicKey, 'supply-point-1');
  const certs = [
    gc(9, 2_000_000n), // covers hour 9 fully
    gc(9, 500_000n), // smaller duplicate for hour 9
    gc(10, 800_000n), // partial
    gc(11, 1_625_000n, { energySource: EnergySource.wind }), // exact
    gc(12, 900_000n, { energySource: EnergySource.coal }), // not renewable
    gc(13, 900_000n, { accountHolder: seeded('someone-else').publicKey }), // other holder
    gc(40, 900_000n), // other day
  ];
  const issued = await issue(await registry(), certs);
  const mdIndex = issued.sim.ledger.meterDays.firstFree();
  const attested = ok(await issued.sim.call('attestMeterDay', ps(attestor), meterDay)).simulator;
  return { sim: attested, meterDay, mdIndex, held: issued.held, readings };
};

describe('claim planning', () => {
  it('picks one eligible certificate per hour and explains the rest', async () => {
    const { meterDay, mdIndex, held } = await scenario();
    const plan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: held });
    const used = plan.pendingClaim.certificates;
    expect(used[9]?.certificate.bundleQuantityWh).toBe(2_000_000n);
    expect(used[10]?.certificate.bundleQuantityWh).toBe(800_000n);
    expect(used[11]?.certificate.energySource).toBe(EnergySource.wind);
    expect(used.filter(Boolean)).toHaveLength(3);
    expect(plan.unused.map((u) => u.reason).sort()).toEqual(['not-renewable', 'other-day', 'other-holder', 'smaller-duplicate']);
    expect(plan.match.fullHours).toBe(2n);
    expect(plan.match.totalMatchedWh).toBe(1_625_000n + 800_000n + 1_625_000n);
  });

  it('keeps the larger bundle whichever order they arrive in', async () => {
    const { meterDay, mdIndex, held } = await scenario();
    const plan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: [held[1]!, held[0]!] });
    expect(plan.pendingClaim.certificates[9]?.certificate.bundleQuantityWh).toBe(2_000_000n);
  });

  it('computes the same match the circuit enforces', () => {
    const loads = Array.from({ length: 24 }, (_, h) => BigInt(1000 + h));
    const certs = loads.map((l, h) => (h % 3 === 0 ? gc(h, l / 2n) : null));
    const m = computeHourlyMatch(loads, certs);
    expect(m.totalLoadWh).toBe(loads.reduce((a, b) => a + b, 0n));
    expect(m.matchBps).toBe((m.totalMatchedWh * 10_000n) / m.totalLoadWh);
    expect(() => computeHourlyMatch(loads.slice(1), certs)).toThrow(HourmarkInputError);
    expect(() => computeHourlyMatch(loads.map(() => 0n), certs)).toThrow('no consumption');
  });
});

describe('preflight, claim and audit', () => {
  it('runs clean, is accepted on the ledger, and verifies for the auditor', async () => {
    const { sim, meterDay, mdIndex, held } = await scenario();
    const plan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: held, ledger: sim.ledger });
    expect(preflightClaim(plan, sim.ledger)).toEqual([]);

    const claimed = ok(
      await sim.call(
        'claimDay',
        { secretKey: factory.secretKey, pendingClaim: plan.pendingClaim },
        plan.startHour,
        plan.match.matchBps,
        plan.match.fullHours,
      ),
    ).simulator;

    const pkg = parseAuditPackage(serializeAuditPackage(exportAuditPackage(plan, claimed.address)));
    const report = verifyAuditPackage(claimed.ledger, pkg);
    expect(report.checks.filter((c) => !c.ok)).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.recomputed?.matchBps).toBe(plan.match.matchBps);

    // An auditor reading a named contract also checks the package names it.
    const named = verifyAuditPackage(claimed.ledger, pkg, { contractAddress: claimed.address.toUpperCase() });
    expect(named.checks[1]).toMatchObject({ name: 'package names this contract', ok: true });
    const elsewhere = verifyAuditPackage(claimed.ledger, pkg, { contractAddress: 'ff'.repeat(32) });
    expect(elsewhere.ok).toBe(false);
    expect(elsewhere.checks.filter((c) => !c.ok).map((c) => c.name)).toEqual(['package names this contract']);

    // After the claim, preflight flags a second attempt before any proving starts.
    const problems = preflightClaim(plan, claimed.ledger).map((p) => p.check);
    expect(problems).toContain('meter-day unclaimed');
    expect(problems).toContain('certificate unclaimed');
    // And the planner, given the ledger, refuses to reuse spent certificates.
    const replan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: held, ledger: claimed.ledger });
    expect(replan.unused.filter((u) => u.reason === 'already-claimed')).toHaveLength(3);
  });

  it('catches an audit package whose loads differ from what was proved', async () => {
    const { sim, meterDay, mdIndex, held } = await scenario();
    const plan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: held });
    const claimed = ok(
      await sim.call('claimDay', { secretKey: factory.secretKey, pendingClaim: plan.pendingClaim }, plan.startHour, plan.match.matchBps, plan.match.fullHours),
    ).simulator;
    const honest = exportAuditPackage(plan, claimed.address);
    const doctored = { ...honest, meterDay: { ...honest.meterDay, loadWh: honest.meterDay.loadWh.map((l) => l / 2n) } };
    const report = verifyAuditPackage(claimed.ledger, doctored);
    expect(report.ok).toBe(false);
    const failed = report.checks.filter((c) => !c.ok).map((c) => c.name);
    expect(failed).toContain('meter-day attested on ledger');
  });

  it('reports a package for a claim that is not on the ledger', async () => {
    const { sim, meterDay, mdIndex, held } = await scenario();
    const plan = planClaim({ meterDay, meterDayIndex: mdIndex, holdings: held });
    const report = verifyAuditPackage(sim.ledger, exportAuditPackage(plan, sim.address));
    expect(report.ok).toBe(false);
    expect(report.checks.at(-1)).toMatchObject({ name: 'claim recorded on ledger', ok: false });
  });

  it('flags preflight problems for an unattested meter-day and unknown certificates', async () => {
    const { sim, readings, held } = await scenario();
    const stranger = await buildMeterDay(readings, factory.publicKey, 'supply-point-2');
    const plan = planClaim({
      meterDay: stranger,
      meterDayIndex: 0n,
      holdings: [{ ...held[0]!, treeIndex: held[0]!.treeIndex + 3n }],
    });
    const checks = preflightClaim(plan, sim.ledger).map((p) => p.check);
    expect(checks).toEqual(['meter-day attested', 'certificate issued']);
  });
});
