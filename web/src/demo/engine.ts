// SPDX-License-Identifier: Apache-2.0
//
// The no-wallet demo. Every step runs the real compiled Hourmark circuits in
// the browser through the contract simulator, so every rule the contract
// enforces on a public network is enforced here too. What is skipped is the
// zero-knowledge proof and the network; the Evidence section shows the same
// steps proved and accepted on Midnight Preview.
//
// A world is immutable: each step returns a new one.

import {
  HourmarkSimulator,
  pureCircuits,
  type CircuitArgs,
  type CircuitName,
  type HourmarkPrivateState,
  type MeterDay,
} from '@hourmark/contract';
import {
  buildMeterDay,
  exportAuditPackage,
  formatBps,
  locateIndex,
  newIdentity,
  parseMeterCsv,
  planClaim,
  verifyAuditPackage,
  type AuditPackage,
  type AuditReport,
  type ClaimPlan,
  type Identity,
} from '@hourmark/sdk';
import {
  certificatesFor,
  DEMO_SUPPLY_POINT,
  meterCsv,
  padBatch,
  ppaHours,
  SECOND_SUPPLY_POINT,
  type DemoBundle,
  type GridHalfHour,
} from '@hourmark/demo';
import { tamperedAudit } from './tamper';

export const BATCH_SIZE = 12;

export type Role = 'operator' | 'issuer' | 'attestor' | 'factory';
export type Party = Role | 'auditor';

export type DemoEvent = {
  readonly seq: number;
  readonly party: Party;
  readonly action: string;
  readonly ok: boolean;
  readonly summary: string;
  readonly error?: string;
  readonly ms: number;
  /** Set on the deliberate double claim, so the page can tell it from a real failure. */
  readonly kind?: 'double-claim';
};

export type HeldBundle = DemoBundle & { readonly treeIndex: bigint };
export type AttestedDay = { readonly supplyPoint: string; readonly meterDay: MeterDay; readonly index: bigint };

export type DemoWorld = {
  readonly date: string;
  readonly share: number;
  readonly ids: Readonly<Record<Role, Identity>>;
  readonly sim: HourmarkSimulator;
  readonly bundles: readonly HeldBundle[];
  readonly meterDays: readonly AttestedDay[];
  readonly plan?: ClaimPlan;
  /** The ledger just before the honest claim, kept for what-if attempts. */
  readonly beforeClaim?: HourmarkSimulator;
  readonly audit?: AuditPackage;
  readonly events: readonly DemoEvent[];
};

const now = (): number => globalThis.performance?.now() ?? Date.now();

export const privateStateOf = (id: Identity, extra: Partial<HourmarkPrivateState> = {}): HourmarkPrivateState => ({
  secretKey: id.secretKey,
  ...extra,
});

const appendEvent = (world: DemoWorld, event: Omit<DemoEvent, 'seq'>): DemoWorld => ({
  ...world,
  events: [...world.events, { ...event, seq: world.events.length + 1 }],
});

export const lastEvent = (world: DemoWorld): DemoEvent | undefined => world.events.at(-1);

/** The refused double claim, once it has been attempted. */
export const doubleClaimRefusal = (world: DemoWorld): DemoEvent | undefined =>
  world.events.find((e) => e.kind === 'double-claim' && !e.ok);
const lastOk = (world: DemoWorld): boolean => lastEvent(world)?.ok === true;

/** Run one circuit as `party` and record it. A refusal leaves the ledger as it was. */
export const step = async <K extends CircuitName>(
  world: DemoWorld,
  party: Party,
  summary: string,
  circuit: K,
  state: HourmarkPrivateState,
  ...args: CircuitArgs<K>
): Promise<DemoWorld> => {
  const t0 = now();
  const out = await world.sim.call(circuit, state, ...args);
  const event = { party, action: circuit, ok: out.call.ok, summary, ms: now() - t0 };
  return appendEvent({ ...world, sim: out.simulator }, out.call.error ? { ...event, error: out.call.error } : event);
};

export const setup = async (date: string, share: number): Promise<DemoWorld> => {
  const ids = { operator: newIdentity(), issuer: newIdentity(), attestor: newIdentity(), factory: newIdentity() };
  const t0 = now();
  const sim = await HourmarkSimulator.deploy(ids.operator.secretKey);
  const deployed = appendEvent(
    { date, share, ids, sim, bundles: [], meterDays: [], events: [] },
    { party: 'operator', action: 'deploy', ok: true, summary: 'Deployed the Hourmark contract', ms: now() - t0 },
  );
  const op = privateStateOf(ids.operator);
  const withIssuer = await step(deployed, 'operator', 'Registered the certificate registry as an issuer', 'addIssuer', op, ids.issuer.publicKey);
  return step(withIssuer, 'operator', 'Registered the meter-data provider as an attestor', 'addAttestor', op, ids.attestor.publicKey);
};

/** The registry issues the PPA's certificates for the day, in batches of 12. */
export const issue = async (world: DemoWorld, grid: readonly GridHalfHour[]): Promise<DemoWorld> => {
  const { issuer, factory } = world.ids;
  const bundles = await certificatesFor(issuer.publicKey, factory.publicKey, world.date, ppaHours(grid, world.date, world.share));
  let current = world;
  for (let start = 0; start < bundles.length; start += BATCH_SIZE) {
    const chunk = bundles.slice(start, start + BATCH_SIZE);
    const before = current.sim.ledger.certificates.firstFree();
    const next = await step(
      current,
      'issuer',
      `Issued ${chunk.length} hourly solar certificates to the factory`,
      'issueCertificateBatch',
      privateStateOf(issuer),
      padBatch(
        chunk.map((b) => b.certificate),
        BATCH_SIZE,
      ),
      BigInt(chunk.length),
    );
    if (!lastOk(next)) return next;
    const tree = next.sim.ledger.certificates;
    const held = chunk.map((b) => ({ ...b, treeIndex: locateIndex(tree, pureCircuits.certificateLeaf(b.certificate), before) }));
    current = { ...next, bundles: [...current.bundles, ...held] };
  }
  return current;
};

/** The meter-data provider commits one day of the factory's hourly readings. */
export const attest = async (world: DemoWorld, supplyPoint: string = DEMO_SUPPLY_POINT): Promise<DemoWorld> => {
  const readings = parseMeterCsv(meterCsv(world.date), world.date);
  const meterDay = await buildMeterDay(readings, world.ids.factory.publicKey, supplyPoint);
  const before = world.sim.ledger.meterDays.firstFree();
  const next = await step(
    world,
    'attestor',
    `Attested 24 hourly readings for ${supplyPoint}`,
    'attestMeterDay',
    privateStateOf(world.ids.attestor),
    meterDay,
  );
  if (!lastOk(next)) return next;
  const index = locateIndex(next.sim.ledger.meterDays, pureCircuits.meterDayLeaf(meterDay), before);
  return { ...next, meterDays: [...world.meterDays, { supplyPoint, meterDay, index }] };
};

const requireMeterDay = (world: DemoWorld, position: number): AttestedDay => {
  const md = world.meterDays[position];
  if (!md) throw new Error('attest a meter-day first');
  return md;
};

const claimWith = (world: DemoWorld, plan: ClaimPlan, summary: string): Promise<DemoWorld> =>
  step(
    world,
    'factory',
    summary,
    'claimDay',
    privateStateOf(world.ids.factory, { pendingClaim: plan.pendingClaim }),
    plan.startHour,
    plan.match.matchBps,
    plan.match.fullHours,
  );

/** The factory proves its hourly match for the day from private inputs only. */
export const claim = async (world: DemoWorld): Promise<DemoWorld> => {
  const md = requireMeterDay(world, 0);
  const plan = planClaim({ meterDay: md.meterDay, meterDayIndex: md.index, holdings: world.bundles, ledger: world.sim.ledger });
  const summary = `Proved ${formatBps(plan.match.matchBps)} hourly match, ${plan.match.fullHours} of 24 hours in full`;
  const next = await claimWith(world, plan, summary);
  if (!lastOk(next)) return { ...next, plan };
  return { ...next, plan, beforeClaim: world.sim, audit: exportAuditPackage(plan, next.sim.address) };
};

/**
 * The key moment. A second supply point is attested, and the factory tries to
 * count the certificates it already used. The plan deliberately ignores the
 * ledger, as a dishonest factory's software would.
 */
export const doubleClaim = async (world: DemoWorld): Promise<DemoWorld> => {
  const attested = await attest(world, SECOND_SUPPLY_POINT);
  if (!lastOk(attested)) return attested;
  const second = requireMeterDay(attested, attested.meterDays.length - 1);
  const plan = planClaim({ meterDay: second.meterDay, meterDayIndex: second.index, holdings: world.bundles });
  const tried = await claimWith(attested, plan, `Tried to count the same certificates again for ${SECOND_SUPPLY_POINT}`);
  return { ...tried, events: tried.events.map((e, i) => (i === tried.events.length - 1 ? { ...e, kind: 'double-claim' as const } : e)) };
};

export { tamperedAudit };

export type AuditOutcome = { readonly world: DemoWorld; readonly report: AuditReport };

/** The auditor checks the factory's openings against the public ledger. */
export const audit = (world: DemoWorld, tampered = false): AuditOutcome => {
  if (!world.audit) throw new Error('claim the day first');
  const pkg = tampered ? tamperedAudit(world.audit) : world.audit;
  const t0 = now();
  const report = verifyAuditPackage(world.sim.ledger, pkg);
  const summary = tampered
    ? 'Checked an altered audit package against the ledger'
    : 'Checked the factory’s audit package against the ledger';
  return { world: appendEvent(world, { party: 'auditor', action: 'verify', ok: report.ok, summary, ms: now() - t0 }), report };
};
