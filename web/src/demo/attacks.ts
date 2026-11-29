// SPDX-License-Identifier: Apache-2.0
//
// Ways a dishonest factory could try to inflate its claim. Each runs the real
// claim circuit on a copy of the ledger, with the factory's own software
// modified to cheat. The contract refuses every one, so no proof can exist.

import { EnergySource, randomBytes32, type GranularCertificate, type HeldCertificate, type PendingClaim } from '@hourmark/contract';
import { newIdentity, type ClaimPlan } from '@hourmark/sdk';
import type { HourmarkSimulator } from '@hourmark/contract';
import { privateStateOf, type DemoWorld } from './engine';

export type AttackId = 'overstate' | 'fabricate' | 'shift-hour' | 'foreign' | 'fossil' | 'reclaim';

export type Attack = {
  readonly id: AttackId;
  readonly title: string;
  /** What the modified factory software does. */
  readonly cheat: string;
  /** The rule in the contract that stops it. */
  readonly rule: string;
  /** The contract's own assertion message for that rule. */
  readonly expected: string;
};

export const ATTACKS: readonly Attack[] = [
  {
    id: 'overstate',
    title: 'Round the figure up',
    cheat: 'Publish a match five points higher than the readings support.',
    rule: 'The circuit recomputes the match from the attested readings and certificates.',
    expected: 'match is overstated',
  },
  {
    id: 'fabricate',
    title: 'Invent a certificate',
    cheat: 'Add a certificate for 02:00 that the registry never issued.',
    rule: 'Every certificate must open a leaf in the registry’s certificate tree.',
    expected: 'certificate path has an unknown root',
  },
  {
    id: 'shift-hour',
    title: 'Move a certificate to another hour',
    cheat: 'Count an afternoon certificate against the evening shift instead.',
    rule: 'A certificate only counts in the hour it was produced.',
    expected: 'certificate is for another hour',
  },
  {
    id: 'foreign',
    title: 'Use another buyer’s certificate',
    cheat: 'Count a wind certificate the registry issued to a different company.',
    rule: 'A certificate only counts for the account that holds it.',
    expected: 'certificate belongs to another account',
  },
  {
    id: 'fossil',
    title: 'Count a gas-fired certificate',
    cheat: 'Fill a night hour with a certificate from a gas plant.',
    rule: 'Only solar, wind, hydro, geothermal and biomass certificates count.',
    expected: 'certificate is not from a renewable source',
  },
  {
    id: 'reclaim',
    title: 'Claim the same day twice',
    cheat: 'Submit the accepted claim again to double the record.',
    rule: 'Each attested meter-day can be claimed once.',
    expected: 'meter-day already claimed',
  },
];

export type AttackResult = {
  readonly id: AttackId;
  readonly refused: boolean;
  readonly error?: string;
  /** Refused by the rule the attempt targets, not by some other check. */
  readonly asExpected: boolean;
};

const attackById = (id: AttackId): Attack => {
  const attack = ATTACKS.find((a) => a.id === id);
  if (!attack) throw new Error(`unknown attempt ${id}`);
  return attack;
};

const EXTRA_HOUR = 2; // 02:00 local: the PPA produces nothing, so the slot is free.
const EVENING_HOUR = 19;

const withSlot = (pending: PendingClaim, hour: number, held: HeldCertificate | null): PendingClaim => ({
  ...pending,
  certificates: pending.certificates.map((c, h) => (h === hour ? held : c)),
});

const firstHeld = (pending: PendingClaim): HeldCertificate => {
  const held = pending.certificates.find((c): c is HeldCertificate => c !== null);
  if (!held) throw new Error('the plan has no certificates');
  return held;
};

/** The last covered hour that has a free hour after it. */
const lastHeldHour = (pending: PendingClaim): number => {
  for (let h = pending.certificates.length - 2; h >= 0; h--) {
    if (pending.certificates[h] !== null && pending.certificates[h + 1] === null) return h;
  }
  throw new Error('no certificate can be moved to a free hour');
};

/** Issue one extra certificate on a copy of the ledger and report where it landed. */
const issueExtra = async (
  world: DemoWorld,
  base: HourmarkSimulator,
  hour: number,
  holder: Uint8Array,
  energySource: EnergySource,
): Promise<{ sim: HourmarkSimulator; held: HeldCertificate }> => {
  const load = world.plan!.pendingClaim.meterDay.loadWh[hour] ?? 0n;
  if (load === 0n) throw new Error(`the factory used no power at ${hour}:00, so this attempt would prove nothing`);
  const template = firstHeld(world.plan!.pendingClaim).certificate;
  const certificate: GranularCertificate = {
    ...template,
    energySource,
    accountHolder: holder,
    productionHour: world.plan!.startHour + BigInt(hour),
    bundleQuantityWh: load,
    bundleSecret: randomBytes32(),
  };
  const treeIndex = base.ledger.certificates.firstFree();
  const out = await base.call('issueCertificate', privateStateOf(world.ids.issuer), certificate);
  if (!out.call.ok) throw new Error(`could not set up the attempt: ${out.call.error}`);
  return { sim: out.simulator, held: { certificate, treeIndex } };
};

type Attempt = { readonly base: HourmarkSimulator; readonly pending: PendingClaim; readonly bpsBump?: bigint };

const prepare = async (world: DemoWorld, id: AttackId, plan: ClaimPlan, before: HourmarkSimulator): Promise<Attempt> => {
  const pending = plan.pendingClaim;
  switch (id) {
    case 'overstate':
      return { base: before, pending, bpsBump: 500n };
    case 'fabricate': {
      const real = firstHeld(pending);
      const fake: HeldCertificate = {
        treeIndex: real.treeIndex,
        certificate: {
          ...real.certificate,
          productionHour: plan.startHour + BigInt(EXTRA_HOUR),
          bundleQuantityWh: pending.meterDay.loadWh[EXTRA_HOUR]!,
          bundleSecret: randomBytes32(),
        },
      };
      return { base: before, pending: withSlot(pending, EXTRA_HOUR, fake) };
    }
    case 'shift-hour': {
      const last = lastHeldHour(pending);
      return { base: before, pending: withSlot(withSlot(pending, last, null), last + 1, pending.certificates[last] ?? null) };
    }
    case 'foreign': {
      const other = newIdentity();
      const { sim, held } = await issueExtra(world, before, EVENING_HOUR, other.publicKey, EnergySource.wind);
      return { base: sim, pending: withSlot(pending, EVENING_HOUR, held) };
    }
    case 'fossil': {
      const { sim, held } = await issueExtra(world, before, EXTRA_HOUR, world.ids.factory.publicKey, EnergySource.gas);
      return { base: sim, pending: withSlot(pending, EXTRA_HOUR, held) };
    }
    case 'reclaim':
      return { base: world.sim, pending };
  }
};

export const runAttack = async (world: DemoWorld, id: AttackId): Promise<AttackResult> => {
  const { plan, beforeClaim } = world;
  if (!plan || !beforeClaim) throw new Error('make the honest claim first');
  const attempt = await prepare(world, id, plan, beforeClaim);
  const out = await attempt.base.call(
    'claimDay',
    privateStateOf(world.ids.factory, { pendingClaim: attempt.pending }),
    plan.startHour,
    plan.match.matchBps + (attempt.bpsBump ?? 0n),
    plan.match.fullHours,
  );
  const refused = !out.call.ok;
  const asExpected = refused && out.call.error === attackById(id).expected;
  return out.call.error ? { id, refused, error: out.call.error, asExpected } : { id, refused, asExpected };
};
