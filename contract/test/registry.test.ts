// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import { HourmarkSimulator, isLeafAt, locateLeaf, pureCircuits } from '../src/index.js';
import {
  attestor,
  certificate,
  expectOk,
  expectRefused,
  factory,
  issuer,
  meterDay,
  operator,
  registry,
  FACTORY_LOAD,
} from './fixtures.js';

describe('deployment', () => {
  it('records the deployer as operator and seeds the empty-slot leaf', async () => {
    const sim = await HourmarkSimulator.deploy(operator.sk);
    expect(sim.ledger.operator).toEqual(operator.pk);
    expect(sim.ledger.certificates.firstFree()).toBe(1n);
    expect(sim.ledger.certificates.pathForLeaf(0n, pureCircuits.emptySlotLeaf()).leaf).toEqual(
      pureCircuits.emptySlotLeaf(),
    );
    expect(sim.ledger.claimsAccepted).toBe(0n);
  });

  it('derives distinct public keys from distinct secrets', () => {
    expect(pureCircuits.publicKey(operator.sk)).not.toEqual(pureCircuits.publicKey(factory.sk));
  });
});

describe('registry', () => {
  it('lets the operator add issuers and attestors', async () => {
    const sim = await registry();
    expect(sim.ledger.issuers.member(issuer.pk)).toBe(true);
    expect(sim.ledger.attestors.member(attestor.pk)).toBe(true);
  });

  it('refuses registry changes from anyone but the operator', async () => {
    const sim = await HourmarkSimulator.deploy(operator.sk);
    expectRefused(await sim.call('addIssuer', factory.ps, factory.pk), 'caller is not the operator');
    expectRefused(await sim.call('addAttestor', factory.ps, factory.pk), 'caller is not the operator');
    const withIssuer = await registry();
    expectRefused(await withIssuer.call('removeIssuer', issuer.ps, issuer.pk), 'caller is not the operator');
    expectRefused(await withIssuer.call('removeAttestor', attestor.ps, attestor.pk), 'caller is not the operator');
  });

  it('stops a removed issuer from issuing', async () => {
    const sim = await registry();
    const removed = await sim.call('removeIssuer', operator.ps, issuer.pk);
    expectOk(removed);
    expect(removed.simulator.ledger.issuers.member(issuer.pk)).toBe(false);
    expectRefused(
      await removed.simulator.call('issueCertificate', issuer.ps, certificate(0, 100_000n)),
      'caller is not a registered issuer',
    );
  });

  it('stops a removed attestor from attesting', async () => {
    const sim = await registry();
    const removed = await sim.call('removeAttestor', operator.ps, attestor.pk);
    expectOk(removed);
    expectRefused(
      await removed.simulator.call('attestMeterDay', attestor.ps, meterDay(FACTORY_LOAD)),
      'caller is not a registered attestor',
    );
  });
});

describe('issuance', () => {
  it('adds a hiding commitment to the certificate tree', async () => {
    const sim = await registry();
    const gc = certificate(9, 1_000_000n);
    const issued = await sim.call('issueCertificate', issuer.ps, gc);
    expectOk(issued);
    const ledger = issued.simulator.ledger;
    expect(ledger.certificatesIssued).toBe(1n);
    expect(ledger.certificates.firstFree()).toBe(2n);
    const leaf = pureCircuits.certificateLeaf(gc);
    expect(isLeafAt(ledger.certificates, 1n, leaf)).toBe(true);
    expect(isLeafAt(ledger.certificates, 0n, leaf)).toBe(false);
    expect(isLeafAt(ledger.certificates, 2n, leaf)).toBe(false);
    expect(locateLeaf(ledger.certificates, leaf, 0n)).toBe(1n);
    expect(locateLeaf(ledger.certificates, pureCircuits.certificateLeaf(certificate(9, 1n)), 0n)).toBeUndefined();
  });

  it('gives two bundles with equal fields different commitments', () => {
    const a = certificate(9, 1_000_000n);
    const b = { ...a, bundleSecret: certificate(9, 1_000_000n).bundleSecret };
    expect(pureCircuits.certificateLeaf(a)).not.toEqual(pureCircuits.certificateLeaf(b));
  });

  it('refuses an unregistered issuer', async () => {
    const sim = await registry();
    expectRefused(
      await sim.call('issueCertificate', factory.ps, certificate(0, 1n, { issuer: factory.pk })),
      'caller is not a registered issuer',
    );
  });

  it('refuses a certificate that names a different issuer', async () => {
    const sim = await registry();
    expectRefused(
      await sim.call('issueCertificate', issuer.ps, certificate(0, 1n, { issuer: factory.pk })),
      'certificate must name the issuing caller',
    );
  });

  it('refuses an empty bundle', async () => {
    const sim = await registry();
    expectRefused(await sim.call('issueCertificate', issuer.ps, certificate(0, 0n)), 'bundle quantity must be positive');
  });
});

describe('batch issuance', () => {
  const batchOf = (n: number) => Array.from({ length: 12 }, (_, i) => certificate(i % n, 100_000n + BigInt(i)));

  it('issues the first count entries and ignores the padding', async () => {
    const sim = await registry();
    const batch = batchOf(5);
    const out = await sim.call('issueCertificateBatch', issuer.ps, batch, 5n);
    expectOk(out);
    const ledger = out.simulator.ledger;
    expect(ledger.certificatesIssued).toBe(5n);
    expect(ledger.certificates.firstFree()).toBe(6n);
    batch.slice(0, 5).forEach((gc, i) => {
      expect(isLeafAt(ledger.certificates, BigInt(i + 1), pureCircuits.certificateLeaf(gc))).toBe(true);
    });
  });

  it('issues a full batch of 12', async () => {
    const out = await (await registry()).call('issueCertificateBatch', issuer.ps, batchOf(12), 12n);
    expectOk(out);
    expect(out.simulator.ledger.certificatesIssued).toBe(12n);
  });

  it('refuses an empty or oversized batch, a foreign issuer field, or an empty bundle', async () => {
    const sim = await registry();
    expectRefused(await sim.call('issueCertificateBatch', issuer.ps, batchOf(3), 0n), 'batch size must be 1 to 12');
    expectRefused(await sim.call('issueCertificateBatch', issuer.ps, batchOf(3), 13n), 'batch size must be 1 to 12');
    const foreign = batchOf(3).map((gc, i) => (i === 1 ? { ...gc, issuer: factory.pk } : gc));
    expectRefused(await sim.call('issueCertificateBatch', issuer.ps, foreign, 3n), 'certificate must name the issuing caller');
    const empty = batchOf(3).map((gc, i) => (i === 2 ? { ...gc, bundleQuantityWh: 0n } : gc));
    expectRefused(await sim.call('issueCertificateBatch', issuer.ps, empty, 3n), 'bundle quantity must be positive');
    expectRefused(await sim.call('issueCertificateBatch', factory.ps, batchOf(3), 3n), 'caller is not a registered issuer');
  });

  it('does not check entries past count', async () => {
    const sim = await registry();
    const batch = batchOf(2).map((gc, i) => (i >= 2 ? { ...gc, issuer: factory.pk, bundleQuantityWh: 0n } : gc));
    expectOk(await sim.call('issueCertificateBatch', issuer.ps, batch, 2n));
  });
});

describe('meter attestation', () => {
  it('adds the meter-day commitment for a registered attestor', async () => {
    const sim = await registry();
    const md = meterDay(FACTORY_LOAD);
    const attested = await sim.call('attestMeterDay', attestor.ps, md);
    expectOk(attested);
    expect(attested.simulator.ledger.meterDaysAttested).toBe(1n);
    expect(isLeafAt(attested.simulator.ledger.meterDays, 0n, pureCircuits.meterDayLeaf(md))).toBe(true);
  });

  it('refuses anyone who is not a registered attestor', async () => {
    const sim = await registry();
    expectRefused(await sim.call('attestMeterDay', factory.ps, meterDay(FACTORY_LOAD)), 'caller is not a registered attestor');
  });
});
