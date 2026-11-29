// SPDX-License-Identifier: Apache-2.0
import { expect } from 'vitest';
import {
  EnergySource,
  HourmarkSimulator,
  pureCircuits,
  randomBytes32,
  type GranularCertificate,
  type HeldCertificate,
  type HourmarkPrivateState,
  type MeterDay,
} from '../src/index.js';

/** 2026-11-20 00:00 JST = 2026-11-19 15:00 UTC, as hours since the Unix epoch. */
export const DAY_START = BigInt(Date.UTC(2026, 10, 19, 15) / 3_600_000);

export const seededKey = (label: string): Uint8Array => {
  const out = new Uint8Array(32);
  new TextEncoder().encodeInto(`hourmark-test:${label}`, out);
  return out;
};

export type Party = { readonly sk: Uint8Array; readonly pk: Uint8Array; readonly ps: HourmarkPrivateState };

export const party = (label: string): Party => {
  const sk = seededKey(label);
  return { sk, pk: pureCircuits.publicKey(sk), ps: { secretKey: sk } };
};

export const operator = party('operator');
export const issuer = party('issuer');
export const attestor = party('attestor');
export const factory = party('factory');
export const rival = party('rival-factory');

export const certificate = (
  hourOffset: number,
  wh: bigint,
  overrides: Partial<GranularCertificate> = {},
): GranularCertificate => ({
  issuer: issuer.pk,
  productionDevice: seededKey('solar-farm-chiba-01'),
  energySource: EnergySource.solar,
  productionHour: DAY_START + BigInt(hourOffset),
  bundleQuantityWh: wh,
  accountHolder: factory.pk,
  bundleSecret: randomBytes32(),
  ...overrides,
});

export const meterDay = (loads: readonly bigint[], overrides: Partial<MeterDay> = {}): MeterDay => ({
  meteringPoint: seededKey('supply-point-0300111'),
  accountHolder: factory.pk,
  startHour: DAY_START,
  loadWh: [...loads],
  salt: randomBytes32(),
  ...overrides,
});

/** A factory shape: two shifts, quiet nights. Wh per hour. */
export const FACTORY_LOAD: readonly bigint[] = [
  400_000n, 380_000n, 370_000n, 360_000n, 380_000n, 450_000n, 900_000n, 1_400_000n,
  1_600_000n, 1_650_000n, 1_700_000n, 1_650_000n, 1_200_000n, 1_600_000n, 1_700_000n, 1_650_000n,
  1_500_000n, 1_300_000n, 1_100_000n, 900_000n, 700_000n, 550_000n, 480_000n, 420_000n,
];

/** Reference matching: floor(10000 * sum(min(load, cert)) / sum(load)). */
export const referenceMatch = (
  loads: readonly bigint[],
  certs: readonly (GranularCertificate | null)[],
): { matchBps: bigint; fullHours: bigint } => {
  let total = 0n;
  let matched = 0n;
  let full = 0n;
  loads.forEach((load, h) => {
    const gc = certs[h] ?? null;
    const m = gc === null ? 0n : load < gc.bundleQuantityWh ? load : gc.bundleQuantityWh;
    total += load;
    matched += m;
    if (m === load) full += 1n;
  });
  return { matchBps: total === 0n ? 0n : (matched * 10_000n) / total, fullHours: full };
};

export const expectOk = (outcome: { call: { ok: boolean; error?: string } }): void => {
  expect(outcome.call.error).toBeUndefined();
  expect(outcome.call.ok).toBe(true);
};

export const expectRefused = (outcome: { call: { ok: boolean; error?: string } }, message: string): void => {
  expect(outcome.call.ok).toBe(false);
  expect(outcome.call.error).toContain(message);
};

/** Deploy, register one issuer and one attestor. */
export const registry = async (): Promise<HourmarkSimulator> => {
  const deployed = await HourmarkSimulator.deploy(operator.sk);
  const a = await deployed.call('addIssuer', operator.ps, issuer.pk);
  expectOk(a);
  const b = await a.simulator.call('addAttestor', operator.ps, attestor.pk);
  expectOk(b);
  return b.simulator;
};

export type Held = (HeldCertificate | null)[];

export const issueAll = async (
  sim: HourmarkSimulator,
  certs: readonly (GranularCertificate | null)[],
): Promise<{ sim: HourmarkSimulator; held: Held }> => {
  let current = sim;
  const held: Held = [];
  for (const gc of certs) {
    if (gc === null) {
      held.push(null);
      continue;
    }
    const treeIndex = current.ledger.certificates.firstFree();
    const outcome = await current.call('issueCertificate', issuer.ps, gc);
    expectOk(outcome);
    current = outcome.simulator;
    held.push({ certificate: gc, treeIndex });
  }
  return { sim: current, held };
};

export const attest = async (sim: HourmarkSimulator, md: MeterDay): Promise<{ sim: HourmarkSimulator; index: bigint }> => {
  const index = sim.ledger.meterDays.firstFree();
  const outcome = await sim.call('attestMeterDay', attestor.ps, md);
  expectOk(outcome);
  return { sim: outcome.simulator, index };
};

export const claimWith = (who: Party, md: MeterDay, meterDayIndex: bigint, held: Held): HourmarkPrivateState => ({
  secretKey: who.sk,
  pendingClaim: { meterDay: md, meterDayIndex, certificates: held },
});
