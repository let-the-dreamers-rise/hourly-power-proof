// SPDX-License-Identifier: Apache-2.0
//
// The scripted demo, run against a real network: one operator, one issuer
// (a registry), one attestor (a metering data provider) and one factory.
// For each day it issues the PPA's hourly certificates, attests the factory's
// (synthetic) meter-day, and claims. Then it tries to claim the same
// certificates again for a second meter and records the refusal.

import { mkdirSync } from 'node:fs';
import { writeOwnerOnly } from '../owner-only.js';
import { join } from 'node:path';
import { buildMeterDay, formatBps, parseMeterCsv, serializeAuditPackage } from '@hourmark/sdk';
import { attemptDoubleClaim, attest, claim, deploy, ledgerOf, register, issue, type Session } from '../ops.js';
import { saveState, stateDirFor, writePublicRecord, type LocalState } from '../store.js';
import {
  certificatesFor,
  DEMO_DATES,
  DEMO_SUPPLY_POINT,
  loadTepco,
  meterCsv,
  ppaHours,
  ppaShare,
  SECOND_SUPPLY_POINT,
  SYNTHETIC_NOTICE,
} from './data.js';

export type ScenarioOptions = {
  readonly root: string;
  readonly days: number;
  readonly tepcoCsv: string;
};

export const runScenario = async (s: Session, initial: LocalState, opts: ScenarioOptions): Promise<LocalState> => {
  const persist = (st: LocalState) => {
    saveState(opts.root, st);
    return st;
  };
  let state = initial;
  if (!state.contractAddress) state = persist(await deploy(s, state));

  const ledger = await ledgerOf(s, state);
  if (!ledger.issuers.member(state.identities.issuer.publicKey)) {
    state = persist(await register(s, state, 'issuer', state.identities.issuer.publicKey));
  }
  if (!ledger.attestors.member(state.identities.attestor.publicKey)) {
    state = persist(await register(s, state, 'attestor', state.identities.attestor.publicKey));
  }

  const grid = loadTepco(opts.tepcoCsv);
  const share = ppaShare(grid);
  s.log(`PPA share of TEPCO-area solar: ${(share * 100).toFixed(5)}% (sized to the week's consumption)`);
  const auditDir = join(stateDirFor(opts.root, state.network), 'audit');
  mkdirSync(auditDir, { recursive: true });

  for (const date of DEMO_DATES.slice(0, opts.days)) {
    if (state.claims.some((c) => c.date === date)) {
      s.log(`${date}: already claimed, skipping`);
      continue;
    }
    if (!state.certificates.some((c) => c.bundleId.startsWith(`DEMO-GC-${date}`))) {
      const { issuer, factory } = state.identities;
      const bundles = await certificatesFor(issuer.publicKey, factory.publicKey, date, ppaHours(grid, date, share));
      state = persist(await issue(s, state, bundles));
    }
    if (!state.meterDays.some((m) => m.date === date)) {
      const readings = parseMeterCsv(meterCsv(date), date);
      const md = await buildMeterDay(readings, state.identities.factory.publicKey, DEMO_SUPPLY_POINT);
      state = persist(await attest(s, state, date, md));
    }
    const out = await claim(s, state, date);
    state = persist(out.state);
    // Audit packages hold openings (the load curve): owner-only, never committed.
    writeOwnerOnly(join(auditDir, `${date}.json`), serializeAuditPackage(out.audit));
    s.log(`${date}: hourly match ${formatBps(out.plan.match.matchBps)}, ${out.plan.match.fullHours}/24 hours fully matched`);
  }

  // The key moment: reuse the first day's certificates for a second meter.
  const first = DEMO_DATES[0];
  const second = await buildMeterDay(parseMeterCsv(meterCsv(first), first), state.identities.factory.publicKey, SECOND_SUPPLY_POINT);
  state = persist(await attest(s, state, first, second));
  s.log(`${first}: trying to claim the same certificates for a second meter`);
  const refusal = await attemptDoubleClaim(s, state, first);
  s.log(`double claim refused: ${refusal}`);

  const path = writePublicRecord(opts.root, state, {
    dataNotice: {
      grid: 'TEPCO Power Grid area supply-demand results, 2026-11-16..22 (data/tepco)',
      factory: SYNTHETIC_NOTICE,
      certificates: 'Demo issuance; quantities follow TEPCO-area solar output scaled to a hypothetical PPA.',
    },
    doubleClaimAttempt: { date: first, refused: true, message: `failed assert: ${refusal}` },
  });
  s.log(`public record written to ${path}`);
  return state;
};
