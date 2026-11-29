// SPDX-License-Identifier: Apache-2.0
import { expect } from 'vitest';
import { HourmarkSimulator, type GranularCertificate, type HeldCertificate } from '@hourmark/contract';
import { identityFromSecret, type Identity } from '../src/index.js';

export const seeded = (label: string): Identity => {
  const sk = new Uint8Array(32);
  new TextEncoder().encodeInto(`hourmark-sdk-test:${label}`, sk);
  return identityFromSecret(sk);
};

export const operator = seeded('operator');
export const issuer = seeded('issuer');
export const attestor = seeded('attestor');
export const factory = seeded('factory');

export const ps = (id: Identity) => ({ secretKey: id.secretKey });

export const ok = <T extends { call: { ok: boolean; error?: string } }>(outcome: T): T => {
  expect(outcome.call.error).toBeUndefined();
  return outcome;
};

export const registry = async (): Promise<HourmarkSimulator> => {
  const sim = await HourmarkSimulator.deploy(operator.secretKey);
  const a = ok(await sim.call('addIssuer', ps(operator), issuer.publicKey));
  return ok(await a.simulator.call('addAttestor', ps(operator), attestor.publicKey)).simulator;
};

export const issue = async (
  sim: HourmarkSimulator,
  certs: readonly GranularCertificate[],
): Promise<{ sim: HourmarkSimulator; held: HeldCertificate[] }> => {
  let current = sim;
  const held: HeldCertificate[] = [];
  for (const certificate of certs) {
    const treeIndex = current.ledger.certificates.firstFree();
    current = ok(await current.call('issueCertificate', ps(issuer), certificate)).simulator;
    held.push({ certificate, treeIndex });
  }
  return { sim: current, held };
};

/** 48 half-hour rows for 2026-11-20 JST, two shifts. */
export const halfHourCsv = (): string => {
  const start = Date.UTC(2026, 10, 19, 15);
  const rows = Array.from({ length: 48 }, (_, i) => {
    const hour = Math.floor(i / 2);
    const kwh = hour >= 8 && hour < 20 ? '812.5' : '190.125';
    return `${new Date(start + i * 1_800_000).toISOString()},${kwh}`;
  });
  return ['interval_start,kwh', ...rows].join('\n');
};
