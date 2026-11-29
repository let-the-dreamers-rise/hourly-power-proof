// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import { attest, claim, issue, setup } from '../src/demo/engine';
import { changedFields, ledgerView } from '../src/demo/ledgerView';
import { DEMO_STEPS, runStep } from '../src/demo/steps';
import { grid, share } from './grid';

describe('ledger view', () => {
  it('shows only public state and marks what each step changed', async () => {
    const registered = await setup('2026-11-16', share);
    const v0 = ledgerView(registered.sim.ledger);
    expect(v0.issuers).toHaveLength(1);
    expect(v0.issuers[0]!.startsWith('IS-')).toBe(true);
    expect(v0.claims).toEqual([]);
    expect(changedFields(undefined, v0)).toEqual([]);

    const issued = await issue(registered, grid);
    const v1 = ledgerView(issued.sim.ledger);
    expect(changedFields(v0, v1)).toEqual(['certificatesIssued', 'certificateRoot']);

    const claimed = await claim(await attest(issued));
    const v2 = ledgerView(claimed.sim.ledger);
    expect(v2.claims).toHaveLength(1);
    expect(v2.claims[0]!.date).toBe('2026-11-16');
    expect(v2.claims[0]!.match).toBe('44.78%');
    expect(v2.nullifiers).toHaveLength(24);
    // Nothing in the public view reveals a reading or a certificate size.
    const text = JSON.stringify(v2);
    const anyReading = claimed.meterDays[0]!.meterDay.loadWh[10]!.toString();
    expect(text.includes(anyReading)).toBe(false);
  });
});

describe('steps', () => {
  it('runs in order and refuses to skip registration', async () => {
    expect(DEMO_STEPS.map((s) => s.id)).toEqual(['register', 'issue', 'attest', 'claim', 'double', 'audit']);
    const ctx = { date: '2026-11-16', share, grid };
    await expect(runStep('issue', undefined, ctx)).rejects.toThrow('register the parties first');
    let world = await runStep('register', undefined, ctx);
    for (const id of ['issue', 'attest', 'claim', 'double', 'audit'] as const) world = await runStep(id, world, ctx);
    expect(world.events.at(-1)!.party).toBe('auditor');
    expect(world.events.some((e) => e.action === 'claimDay' && !e.ok)).toBe(true);
  });
});
