// SPDX-License-Identifier: Apache-2.0
import { beforeAll, describe, expect, it } from 'vitest';
import { ppaShare } from '@hourmark/demo';
import { audit, attest, claim, doubleClaim, issue, lastEvent, setup, tamperedAudit, type DemoWorld } from '../src/demo/engine';
import { ATTACKS, runAttack } from '../src/demo/attacks';
import { grid } from './grid';

const DATE = '2026-11-16';

let claimed: DemoWorld;

beforeAll(async () => {
  const ready = await attest(await issue(await setup(DATE, ppaShare(grid)), grid));
  claimed = await claim(ready);
});

describe('demo walkthrough', () => {
  it('registers the parties, issues, attests and claims with real circuits', () => {
    const ledger = claimed.sim.ledger;
    expect(claimed.events.map((e) => e.action)).toEqual([
      'deploy',
      'addIssuer',
      'addAttestor',
      'issueCertificateBatch',
      'attestMeterDay',
      'claimDay',
    ]);
    expect(claimed.events.every((e) => e.ok)).toBe(true);
    expect(ledger.issuers.member(claimed.ids.issuer.publicKey)).toBe(true);
    expect(ledger.certificatesIssued).toBe(BigInt(claimed.bundles.length));
    expect(ledger.claims.size()).toBe(1n);
    expect(ledger.spent.size()).toBe(24n);
    const [, record] = [...ledger.claims][0]!;
    expect(record.matchBps).toBe(claimed.plan!.match.matchBps);
    expect(lastEvent(claimed)!.summary).toContain('hourly match');
  });

  it('refuses the double claim and leaves claims and spent certificates as they were', async () => {
    const after = await doubleClaim(claimed);
    const refusal = lastEvent(after)!;
    expect(refusal.ok).toBe(false);
    expect(refusal.error).toBe('certificate already claimed');
    expect(after.meterDays).toHaveLength(2);
    expect(after.sim.ledger.claims.size()).toBe(1n);
    expect(after.sim.ledger.spent.size()).toBe(24n);
  });

  it('lets the auditor confirm the claim and catch an altered package', () => {
    const honest = audit(claimed);
    expect(honest.report.ok).toBe(true);
    expect(lastEvent(honest.world)!.party).toBe('auditor');
    const altered = audit(claimed, true);
    expect(altered.report.ok).toBe(false);
    expect(altered.report.checks.find((c) => c.name === 'meter-day attested on ledger')!.ok).toBe(false);
    expect(tamperedAudit(claimed.audit!).meterDay.loadWh[2]).toBe(claimed.audit!.meterDay.loadWh[2]! / 2n);
  });

  it('needs the earlier steps before claiming or auditing', async () => {
    const fresh = await setup(DATE, ppaShare(grid));
    await expect(claim(fresh)).rejects.toThrow('attest a meter-day first');
    expect(() => audit(fresh)).toThrow('claim the day first');
    await expect(runAttack(fresh, 'overstate')).rejects.toThrow('honest claim first');
  });
});

describe('cheating attempts', () => {
  const expected: Record<string, string> = {
    overstate: 'match is overstated',
    fabricate: 'certificate path has an unknown root',
    'shift-hour': 'certificate is for another hour',
    foreign: 'certificate belongs to another account',
    fossil: 'certificate is not from a renewable source',
    reclaim: 'meter-day already claimed',
  };

  it.each(ATTACKS.map((a) => a.id))('%s is refused by the rule it targets', async (id) => {
    const result = await runAttack(claimed, id);
    expect(result.refused).toBe(true);
    expect(result.error).toBe(expected[id]);
    expect(result.asExpected).toBe(true);
    expect(ATTACKS.find((a) => a.id === id)!.expected).toBe(expected[id]);
  });

  it('marks the double claim so the page can tell it from a real failure', async () => {
    const after = await doubleClaim(claimed);
    expect(lastEvent(after)!.kind).toBe('double-claim');
    expect(claimed.events.every((e) => e.kind === undefined)).toBe(true);
  });

  it('refuses to fake a tampered package from a zero reading', () => {
    const zeroed = { ...claimed.audit!, meterDay: { ...claimed.audit!.meterDay, loadWh: claimed.audit!.meterDay.loadWh.map(() => 0n) } };
    expect(() => tamperedAudit(zeroed)).toThrow('no reading to alter');
  });

  it('describes every attempt for the page', () => {
    expect(new Set(ATTACKS.map((a) => a.id)).size).toBe(ATTACKS.length);
    for (const a of ATTACKS) expect(a.title && a.cheat && a.rule).toBeTruthy();
  });
});
