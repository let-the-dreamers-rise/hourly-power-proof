// SPDX-License-Identifier: Apache-2.0
//
// Role operations: what an operator, issuer, attestor and factory each do,
// on a real network. Each returns the next LocalState rather than mutating.

import {
  pureCircuits,
  randomBytes32,
  type GranularCertificate,
  type HourmarkPrivateState,
  type Ledger,
  type MeterDay,
} from '@hourmark/contract';
import {
  exportAuditPackage,
  locateIndex,
  planClaim,
  preflightClaim,
  toHex,
  type AuditPackage,
  type ClaimPlan,
} from '@hourmark/sdk';
import { padBatch } from '@hourmark/demo';
import { callAs, deployHourmark, readLedger, type TxReceipt } from './chain/contract.js';
import type { HourmarkProviders } from './chain/providers.js';
import type { LocalState, Role } from './store.js';

export type Session = {
  readonly providers: HourmarkProviders;
  readonly log: (message: string) => void;
};

export const BATCH_SIZE = 12;

/** The claimDay assertion that stops a certificate being counted twice. */
export const DOUBLE_CLAIM_REFUSAL = 'certificate already claimed';

const ps = (state: LocalState, role: Role, extra: Partial<HourmarkPrivateState> = {}): HourmarkPrivateState => ({
  secretKey: state.identities[role].secretKey,
  ...extra,
});

const requireAddress = (state: LocalState): string => {
  if (!state.contractAddress) throw new Error('no contract deployed on this network yet (run deploy)');
  return state.contractAddress;
};

const withReceipt = (state: LocalState, receipt: TxReceipt): LocalState => ({
  ...state,
  receipts: [...state.receipts, receipt],
});

const timed = async <T>(s: Session, label: string, fn: () => Promise<T>): Promise<T> => {
  const start = Date.now();
  s.log(`${label}: proving and submitting`);
  const out = await fn();
  s.log(`${label}: done in ${((Date.now() - start) / 1000).toFixed(0)} s`);
  return out;
};

export const ledgerOf = (s: Session, state: LocalState): Promise<Ledger> => readLedger(s.providers, requireAddress(state));

export const deploy = async (s: Session, state: LocalState): Promise<LocalState> => {
  const { contractAddress, receipt } = await timed(s, 'deploy', () =>
    deployHourmark(s.providers, state.identities.operator.secretKey),
  );
  s.log(`contract ${contractAddress} (tx ${receipt.txHash})`);
  return withReceipt({ ...state, contractAddress }, receipt);
};

export const register = async (s: Session, state: LocalState, kind: 'issuer' | 'attestor', publicKey: Uint8Array) => {
  const circuit = kind === 'issuer' ? 'addIssuer' : 'addAttestor';
  const receipt = await timed(s, circuit, () =>
    callAs(s.providers, requireAddress(state), 'operator', ps(state, 'operator'), circuit, [publicKey]),
  );
  return withReceipt(state, receipt);
};

/** Issue bundles in batches of 12, recording each leaf's tree index for the holder. */
export const issue = async (
  s: Session,
  state: LocalState,
  bundles: readonly { bundleId: string; certificate: GranularCertificate }[],
): Promise<LocalState> => {
  let next = state;
  for (let start = 0; start < bundles.length; start += BATCH_SIZE) {
    const chunk = bundles.slice(start, start + BATCH_SIZE);
    const padded = padBatch(
      chunk.map((b) => b.certificate),
      BATCH_SIZE,
    );
    const before = (await ledgerOf(s, next)).certificates.firstFree();
    const receipt = await timed(s, `issue ${chunk.length} certificate(s)`, () =>
      callAs(s.providers, requireAddress(next), 'issuer', ps(next, 'issuer'), 'issueCertificateBatch', [padded, BigInt(chunk.length)]),
    );
    const ledger = await ledgerOf(s, next);
    const held = chunk.map((b) => {
      const index = locateIndex(ledger.certificates, pureCircuits.certificateLeaf(b.certificate), before);
      return { bundleId: b.bundleId, certificate: b.certificate, treeIndex: index };
    });
    next = withReceipt({ ...next, certificates: [...next.certificates, ...held] }, receipt);
  }
  return next;
};

export const attest = async (s: Session, state: LocalState, date: string, meterDay: MeterDay): Promise<LocalState> => {
  const before = (await ledgerOf(s, state)).meterDays.firstFree();
  const receipt = await timed(s, `attest meter-day ${date}`, () =>
    callAs(s.providers, requireAddress(state), 'attestor', ps(state, 'attestor'), 'attestMeterDay', [meterDay]),
  );
  const index = locateIndex((await ledgerOf(s, state)).meterDays, pureCircuits.meterDayLeaf(meterDay), before);
  return withReceipt({ ...state, meterDays: [...state.meterDays, { date, meterDay, index }] }, receipt);
};

export type ClaimOutcome = {
  readonly state: LocalState;
  readonly plan: ClaimPlan;
  readonly audit: AuditPackage;
};

export class ClaimRefused extends Error {
  override readonly name = 'ClaimRefused';
}

/** Plan, preflight against the live ledger, then prove and submit. */
export const claim = async (s: Session, state: LocalState, date: string, meterDayIndexOverride?: number): Promise<ClaimOutcome> => {
  const held = state.meterDays.filter((m) => m.date === date);
  const md = held[meterDayIndexOverride ?? held.length - 1];
  if (!md) throw new Error(`no attested meter-day for ${date}`);
  const ledger = await ledgerOf(s, state);
  const plan = planClaim({ meterDay: md.meterDay, meterDayIndex: md.index, holdings: state.certificates });
  const problems = preflightClaim(plan, ledger);
  if (problems.length > 0) {
    throw new ClaimRefused(`preflight refused the claim: ${problems.map((p) => `${p.check} (${p.detail})`).join('; ')}`);
  }
  const receipt = await timed(s, `claim ${date}`, () =>
    callAs(
      s.providers,
      requireAddress(state),
      'factory',
      ps(state, 'factory', { pendingClaim: plan.pendingClaim }),
      'claimDay',
      [plan.startHour, plan.match.matchBps, plan.match.fullHours],
    ),
  );
  const summary = { date, claimId: toHex(plan.claimId), matchBps: plan.match.matchBps, fullHours: plan.match.fullHours, receipt };
  return {
    state: withReceipt({ ...state, claims: [...state.claims, summary] }, receipt),
    plan,
    audit: exportAuditPackage(plan, requireAddress(state)),
  };
};

/**
 * Try to reuse already-claimed certificates for a second meter-day. Skips the
 * off-chain preflight on purpose, so the refusal comes from the contract's
 * own circuit: the wallet cannot even build a proof for it.
 */
export const attemptDoubleClaim = async (s: Session, state: LocalState, date: string): Promise<string> => {
  const md = state.meterDays.filter((m) => m.date === date).at(-1);
  if (!md) throw new Error(`no attested meter-day for ${date}`);
  const plan = planClaim({ meterDay: md.meterDay, meterDayIndex: md.index, holdings: state.certificates });
  try {
    await callAs(s.providers, requireAddress(state), 'factory', ps(state, 'factory', { pendingClaim: plan.pendingClaim }), 'claimDay', [
      plan.startHour,
      plan.match.matchBps,
      plan.match.fullHours,
    ]);
  } catch (error) {
    // Only the contract's own refusal counts. A network or proof-server failure
    // is not a refusal, and its message may carry endpoint URLs.
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes(DOUBLE_CLAIM_REFUSAL)) return DOUBLE_CLAIM_REFUSAL;
    throw error;
  }
  throw new Error('double claim was accepted; this must never happen');
};

export const freshSalt = randomBytes32;
