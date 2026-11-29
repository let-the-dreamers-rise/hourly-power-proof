// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import {
  EnergySource,
  pathAt,
  pureCircuits,
  witnesses,
  type GranularCertificate,
  type HourmarkSimulator,
  type MeterDay,
} from '../src/index.js';
import {
  attest,
  certificate,
  claimWith,
  DAY_START,
  expectOk,
  expectRefused,
  factory,
  FACTORY_LOAD,
  issueAll,
  meterDay,
  referenceMatch,
  registry,
  rival,
  type Held,
} from './fixtures.js';

/** Solar PPA shape: certificates only between 07:00 and 17:00 JST. */
const solarDay = (holder = factory.pk): (GranularCertificate | null)[] =>
  FACTORY_LOAD.map((load, h) => {
    if (h < 7 || h > 16) return null;
    const peak = h >= 10 && h <= 14;
    return certificate(h, peak ? load + 200_000n : load / 2n, { accountHolder: holder });
  });

type Ready = {
  sim: HourmarkSimulator;
  md: MeterDay;
  mdIndex: bigint;
  certs: (GranularCertificate | null)[];
  held: Held;
};

const ready = async (certs = solarDay(), md = meterDay(FACTORY_LOAD)): Promise<Ready> => {
  const issued = await issueAll(await registry(), certs);
  const attested = await attest(issued.sim, md);
  return { sim: attested.sim, md, mdIndex: attested.index, certs, held: issued.held };
};

const claim = (r: Ready, bps?: bigint, full?: bigint) => {
  const expected = referenceMatch(r.md.loadWh, r.certs);
  return r.sim.call(
    'claimDay',
    claimWith(factory, r.md, r.mdIndex, r.held),
    r.md.startHour,
    bps ?? expected.matchBps,
    full ?? expected.fullHours,
  );
};

const noCertificates = (): Held => FACTORY_LOAD.map(() => null);

describe('claimDay', () => {
  it('accepts an honest claim and publishes only the summary', async () => {
    const r = await ready();
    const expected = referenceMatch(r.md.loadWh, r.certs);
    const outcome = await claim(r);
    expectOk(outcome);

    const ledger = outcome.simulator.ledger;
    const id = pureCircuits.claimId(r.md);
    expect(ledger.claimsAccepted).toBe(1n);
    expect(ledger.claims.member(id)).toBe(true);
    const record = ledger.claims.lookup(id);
    expect(record).toEqual({
      claimant: factory.pk,
      startHour: DAY_START,
      matchBps: expected.matchBps,
      fullHours: expected.fullHours,
    });
    expect(Object.keys(record).sort()).toEqual(['claimant', 'fullHours', 'matchBps', 'startHour']);
    expect(expected.matchBps).toBeGreaterThan(0n);
    expect(expected.matchBps).toBeLessThan(10_000n);
  });

  it('consumes 24 nullifiers per claim, each pointing at the claim', async () => {
    const r = await ready();
    const outcome = await claim(r);
    expectOk(outcome);
    const ledger = outcome.simulator.ledger;
    const id = pureCircuits.claimId(r.md);
    expect(ledger.spent.size()).toBe(24n);
    for (const [, claimRef] of ledger.spent) {
      expect(claimRef).toEqual(id);
    }
    for (const gc of r.certs) {
      if (gc) expect(ledger.spent.lookup(pureCircuits.certificateNullifier(gc))).toEqual(id);
    }
  });

  it('accepts a day with no certificates at 0%', async () => {
    const outcome = await claim(await ready(FACTORY_LOAD.map(() => null)), 0n, 0n);
    expectOk(outcome);
  });

  it('accepts a fully matched day at 100% with 24 full hours', async () => {
    const certs = FACTORY_LOAD.map((load, h) => certificate(h, load, { energySource: EnergySource.wind }));
    expectOk(await claim(await ready(certs), 10_000n, 24n));
  });

  it('refuses a certificate that was already claimed (double claim)', async () => {
    const r = await ready();
    const first = await claim(r);
    expectOk(first);

    // Same certificates, a second metering point attested for the same day.
    const secondMeter = meterDay(FACTORY_LOAD, { meteringPoint: new Uint8Array(32).fill(7) });
    const attested = await attest(first.simulator, secondMeter);
    const expected = referenceMatch(secondMeter.loadWh, r.certs);
    const second = await attested.sim.call(
      'claimDay',
      claimWith(factory, secondMeter, attested.index, r.held),
      DAY_START,
      expected.matchBps,
      expected.fullHours,
    );
    expectRefused(second, 'certificate already claimed');
    expect(second.simulator.ledger.claimsAccepted).toBe(1n);
  });

  it('refuses to claim the same meter-day twice', async () => {
    const r = await ready();
    const first = await claim(r);
    expectOk(first);
    const again = await first.simulator.call(
      'claimDay',
      claimWith(factory, r.md, r.mdIndex, noCertificates()),
      DAY_START,
      0n,
      0n,
    );
    expectRefused(again, 'meter-day already claimed');
  });

  it('refuses a certificate held by another account', async () => {
    expectRefused(await claim(await ready(solarDay(rival.pk))), 'certificate belongs to another account');
  });

  it('refuses a meter-day that belongs to another account', async () => {
    const md = meterDay(FACTORY_LOAD, { accountHolder: rival.pk });
    expectRefused(await claim(await ready(solarDay(), md)), 'meter-day belongs to another account');
  });

  it('refuses a certificate placed in the wrong hour', async () => {
    const r = await ready();
    const swapped = [...r.held];
    [swapped[9], swapped[10]] = [r.held[10] ?? null, r.held[9] ?? null];
    const outcome = await r.sim.call('claimDay', claimWith(factory, r.md, r.mdIndex, swapped), DAY_START, 0n, 0n);
    expectRefused(outcome, 'certificate is for another hour');
  });

  it('refuses a certificate from a non-renewable source', async () => {
    const certs = solarDay();
    certs[12] = certificate(12, 1_000_000n, { energySource: EnergySource.gas });
    expectRefused(await claim(await ready(certs)), 'certificate is not from a renewable source');
  });

  it('refuses a claim for another period than the meter-day', async () => {
    const r = await ready();
    const outcome = await r.sim.call('claimDay', claimWith(factory, r.md, r.mdIndex, r.held), DAY_START + 24n, 0n, 0n);
    expectRefused(outcome, 'meter-day is for another period');
  });

  it('refuses an overstated, understated or out-of-range match', async () => {
    const r = await ready();
    const { matchBps, fullHours } = referenceMatch(r.md.loadWh, r.certs);
    expectRefused(await claim(r, matchBps + 1n, fullHours), 'match is overstated');
    expectRefused(await claim(r, matchBps - 1n, fullHours), 'match is understated');
    expectRefused(await claim(r, 10_001n, fullHours), 'match is above 100%');
    expectRefused(await claim(r, matchBps, fullHours + 1n), 'full-hour count is wrong');
  });

  it('refuses a meter-day with no consumption', async () => {
    const md = meterDay(FACTORY_LOAD.map(() => 0n));
    expectRefused(await claim(await ready(FACTORY_LOAD.map(() => null), md), 0n, 24n), 'meter-day has no consumption');
  });

  it('refuses a meter-day that no attestor attested', async () => {
    const r = await ready();
    const unattested = meterDay(FACTORY_LOAD);
    const outcome = await r.sim.call('claimDay', claimWith(factory, unattested, r.mdIndex, r.held), DAY_START, 0n, 0n);
    expectRefused(outcome, 'meter-day is not attested');
  });

  it('refuses a certificate whose reported index is wrong', async () => {
    const r = await ready();
    const held = [...r.held];
    const noon = held[12]!;
    held[12] = { ...noon, treeIndex: noon.treeIndex + 1n };
    const outcome = await r.sim.call('claimDay', claimWith(factory, r.md, r.mdIndex, held), DAY_START, 0n, 0n);
    expectRefused(outcome, 'certificate path has an unknown root');
  });

  it('stops in the witness when an index has not been filled', async () => {
    const r = await ready();
    const outcome = await r.sim.call('claimDay', claimWith(factory, r.md, 999n, r.held), DAY_START, 0n, 0n);
    expectRefused(outcome, 'tree index 999 has not been filled yet');
  });

  it('stops in the witness when no claim is pending', async () => {
    const r = await ready();
    expectRefused(await r.sim.call('claimDay', { secretKey: factory.sk }, DAY_START, 0n, 0n), 'no pending claim');
  });
});

describe('claimDay against a dishonest prover', () => {
  it('rejects a genuine meter-day path that belongs to a different leaf', async () => {
    const r = await ready();
    // Another factory's day is attested; the cheat replays its path for an unattested day.
    const other = meterDay(FACTORY_LOAD, { accountHolder: rival.pk });
    const attested = await attest(r.sim, other);
    const fake = meterDay(FACTORY_LOAD.map((l) => l / 4n));
    const cheat = attested.sim.withWitnesses({
      meterDayPath: (ctx) => [ctx.privateState, pathAt(ctx.ledger.meterDays, attested.index, pureCircuits.meterDayLeaf(other))],
    });
    const { matchBps, fullHours } = referenceMatch(fake.loadWh, r.certs);
    const outcome = await cheat.call('claimDay', claimWith(factory, fake, r.mdIndex, r.held), DAY_START, matchBps, fullHours);
    expectRefused(outcome, 'meter-day path is for another leaf');
  });

  it('rejects a certificate path that proves a different leaf', async () => {
    const r = await ready();
    const invented = certificate(12, 5_000_000n);
    const realNoon = r.held[12]!;
    const certs = [...r.certs];
    certs[12] = invented;
    const held: Held = [...r.held];
    held[12] = { certificate: invented, treeIndex: realNoon.treeIndex };
    const cheat = r.sim.withWitnesses({
      certificateSlot: (ctx, hour) => {
        if (hour !== 12n) return witnesses.certificateSlot(ctx, hour);
        const path = pathAt(ctx.ledger.certificates, realNoon.treeIndex, pureCircuits.certificateLeaf(realNoon.certificate));
        return [ctx.privateState, { present: true, certificate: invented, path }];
      },
    });
    const { matchBps, fullHours } = referenceMatch(r.md.loadWh, certs);
    const outcome = await cheat.call('claimDay', claimWith(factory, r.md, r.mdIndex, held), DAY_START, matchBps, fullHours);
    expectRefused(outcome, 'certificate path is for another leaf');
  });

  it('cannot burn a real certificate through a padding slot', async () => {
    const r = await ready();
    const victim = r.held[12]!.certificate;
    const cheat = r.sim.withWitnesses({
      certificateSlot: (ctx, hour) => {
        const [ps, slot] = witnesses.certificateSlot(ctx, hour);
        return hour === 3n ? [ps, { ...slot, present: false, certificate: victim }] : [ps, slot];
      },
    });
    // The padding nullifier lives in a separate domain, so the real one is untouched
    // and the honest certificate for hour 12 still claims normally in the same proof.
    const outcome = await claim({ ...r, sim: cheat });
    expectOk(outcome);
    expect(outcome.simulator.ledger.spent.lookup(pureCircuits.certificateNullifier(victim))).toEqual(
      pureCircuits.claimId(r.md),
    );
    expect(pureCircuits.paddingNullifier(victim)).not.toEqual(pureCircuits.certificateNullifier(victim));
  });
});

describe('claimDay matches the reference calculation', () => {
  const randomInt = (max: number) => Math.floor(Math.random() * max);

  it.each(Array.from({ length: 6 }, (_, i) => i))('random day %i', async () => {
    const loads = FACTORY_LOAD.map(() => BigInt(randomInt(3_000_000)));
    loads[randomInt(24)] = 1n + BigInt(randomInt(10));
    const certs = loads.map((load, h) =>
      Math.random() < 0.35
        ? null
        : certificate(h, 1n + BigInt(randomInt(Number(load) * 2 + 2)), { energySource: EnergySource.hydro }),
    );
    const r = await ready(certs, meterDay(loads));
    const expected = referenceMatch(loads, certs);
    expectOk(await claim(r));
    if (expected.matchBps < 10_000n) expectRefused(await claim(r, expected.matchBps + 1n), 'match is overstated');
  });
});
