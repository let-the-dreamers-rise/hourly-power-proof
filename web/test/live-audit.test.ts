// SPDX-License-Identifier: Apache-2.0
// The audit packages from the Midnight Preview run, checked against the
// contract state captured from the public Preview indexer after that run:
// the same check the page runs against the live ledger.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodeContractAction } from '../src/live/liveLedger';
import { auditAgainstLedger, certificateWhByHour, type PublishedAudit } from '../src/live/liveAudit';

const PREVIEW_ADDRESS = '644c2efbab3ec19f1c7c9f958d8642394b5d013278c0e721fb9a0446fdcea331';

const fixture = (name: string) =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'test', 'fixtures', name), 'utf8')) as unknown;

const published = (date: string): PublishedAudit => ({
  date,
  text: readFileSync(resolve(process.cwd(), '..', 'deployments', 'preview-audit', `${date}.json`), 'utf8'),
  url: `/audit/${date}.json`,
});

const preview = decodeContractAction(fixture('preview-contract-action.json'));

const okResult = (result: ReturnType<typeof auditAgainstLedger>) => {
  if (result.status !== 'ok') throw new Error(`expected a report, got: ${result.message}`);
  return result;
};

describe('auditing the published Preview claims', () => {
  it('reads the Preview contract state captured from the public indexer', () => {
    expect(preview.view.claims.map((c) => [c.date, c.match, c.fullHours])).toEqual([
      ['2026-11-16', '44.78%', '7'],
      ['2026-11-17', '9.61%', '0'],
    ]);
    expect(preview.lastTxHash).toBe('a45b3aeccca279aaa97fe1bf3120a699eebc7313f5ece2c7536d615b41a63db4');
  });

  it('verifies both days against the ledger, and recomputes the public figures', () => {
    const monday = okResult(auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, published('2026-11-16')));
    expect(monday.report.checks.filter((c) => !c.ok)).toEqual([]);
    expect(monday.report.ok).toBe(true);
    expect(monday.report.recomputed).toMatchObject({ matchBps: 4478n, fullHours: 7n });
    expect(monday.report.checks[1]).toMatchObject({ name: 'package names this contract', ok: true });

    const tuesday = okResult(auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, published('2026-11-17')));
    expect(tuesday.report.ok).toBe(true);
    expect(tuesday.report.recomputed).toMatchObject({ matchBps: 961n, fullHours: 0n });
  });

  it('fails an altered package against the same ledger', () => {
    const altered = okResult(auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, published('2026-11-16'), true));
    expect(altered.tampered).toBe(true);
    expect(altered.report.ok).toBe(false);
    expect(altered.report.checks.filter((c) => !c.ok).map((c) => c.name)).toContain('meter-day attested on ledger');
  });

  it('fails a package checked against another contract', () => {
    const other = okResult(auditAgainstLedger(preview.ledger, 'ff'.repeat(32), published('2026-11-16')));
    expect(other.report.ok).toBe(false);
    expect(other.report.checks.filter((c) => !c.ok).map((c) => c.name)).toEqual(['package names this contract']);

    const local = decodeContractAction(fixture('local-contract-action.json'));
    const elsewhere = okResult(auditAgainstLedger(local.ledger, PREVIEW_ADDRESS, published('2026-11-16')));
    expect(elsewhere.report.ok).toBe(false);
    expect(elsewhere.report.checks.at(-1)).toMatchObject({ name: 'claim recorded on ledger', ok: false });
  });

  it('reports a check that cannot run instead of throwing', () => {
    const pkg = JSON.parse(published('2026-11-16').text);
    pkg.meterDay.loadWh[2] = '0';
    const zeroed = { date: '2026-11-16', text: JSON.stringify(pkg), url: '' };
    expect(auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, zeroed, true)).toEqual({
      status: 'error',
      message: 'The check could not run: hour 2 has no reading to alter',
    });
  });

  it('reports a package that cannot be read instead of throwing', () => {
    const broken = auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, { date: '2026-11-16', text: '{', url: '' });
    expect(broken).toEqual({
      status: 'error',
      message: 'The published audit package could not be read: audit package: not valid JSON',
    });
  });

  it('lays the disclosed certificates out by hour of the day', () => {
    const monday = okResult(auditAgainstLedger(preview.ledger, PREVIEW_ADDRESS, published('2026-11-16')));
    const byHour = certificateWhByHour(monday.pkg);
    expect(byHour).toHaveLength(24);
    expect(byHour.filter((wh) => wh > 0n)).toHaveLength(monday.pkg.certificates.length);
    const total = monday.pkg.certificates.reduce((sum, c) => sum + c.certificate.bundleQuantityWh, 0n);
    expect(byHour.reduce((a, b) => a + b, 0n)).toBe(total);
    expect(byHour.slice(0, 6).every((wh) => wh === 0n)).toBe(true);
  });
});
