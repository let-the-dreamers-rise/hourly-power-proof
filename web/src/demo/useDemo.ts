// SPDX-License-Identifier: Apache-2.0
// React state for the walkthrough. The world itself is immutable; this hook
// only swaps it for the next one and records what changed on the ledger.

import { useCallback, useRef, useState } from 'react';
import type { AuditReport } from '@hourmark/sdk';
import { runAttack, type AttackId, type AttackResult } from './attacks';
import { audit, lastEvent, type DemoWorld } from './engine';
import { changedFields, ledgerView, type LedgerField } from './ledgerView';
import { DEMO_STEPS, runStep, type StepContext, type StepId } from './steps';

export type AttackState =
  | { readonly status: 'running' }
  | { readonly status: 'error'; readonly message: string }
  | ({ readonly status: 'done' } & AttackResult);

export type AuditState = { readonly report: AuditReport; readonly tampered: boolean };

export type DemoState = {
  readonly world?: DemoWorld;
  readonly completed: number;
  readonly busy: StepId | null;
  readonly error?: string;
  readonly changed: readonly LedgerField[];
  readonly attacks: Partial<Readonly<Record<AttackId, AttackState>>>;
  readonly audit?: AuditState;
};

const INITIAL: DemoState = { completed: 0, busy: null, changed: [], attacks: {} };
const STEP_PAUSE_MS = 650;

/** Let the browser paint the busy state before the circuits run. */
const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 30));

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const withoutError = ({ error: _cleared, ...rest }: DemoState): DemoState => rest;

type StepOutcome = { readonly world: DemoWorld; readonly audit?: AuditState };

const perform = async (step: StepId, world: DemoWorld | undefined, ctx: StepContext): Promise<StepOutcome> => {
  if (step === 'audit' && world) {
    const out = audit(world);
    return { world: out.world, audit: { report: out.report, tampered: false } };
  }
  return { world: await runStep(step, world, ctx) };
};

/** Every step must succeed except the double claim, whose refusal is the point. */
const stepFailure = (step: StepId, world: DemoWorld): string | undefined => {
  const event = lastEvent(world);
  if (step === 'double' || !event || event.ok) return undefined;
  return `${event.summary} was refused: ${event.error ?? 'no reason given'}`;
};

export const useDemo = (ctx: StepContext) => {
  const [state, setState] = useState<DemoState>(INITIAL);
  const latest = useRef(state);
  // Bumped by reset(): any work started before it is discarded when it finishes.
  const generation = useRef(0);

  const update = (change: (s: DemoState) => DemoState) => {
    latest.current = change(latest.current);
    setState(latest.current);
  };

  const runNext = useCallback(async (): Promise<boolean> => {
    const current = latest.current;
    const step = DEMO_STEPS[current.completed];
    if (!step || current.busy) return false;
    const gen = generation.current;
    update((s) => ({ ...withoutError(s), busy: step.id }));
    await nextFrame();
    try {
      const before = current.world ? ledgerView(current.world.sim.ledger) : undefined;
      const out = await perform(step.id, current.world, ctx);
      if (gen !== generation.current) return false;
      const failure = stepFailure(step.id, out.world);
      if (failure) {
        update((s) => ({ ...s, world: out.world, busy: null, error: failure }));
        return false;
      }
      const changed = changedFields(before, ledgerView(out.world.sim.ledger));
      update((s) => ({
        ...s,
        world: out.world,
        completed: s.completed + 1,
        busy: null,
        changed,
        ...(out.audit ? { audit: out.audit } : {}),
      }));
      return true;
    } catch (error) {
      if (gen === generation.current) update((s) => ({ ...s, busy: null, error: messageOf(error) }));
      return false;
    }
  }, [ctx]);

  const runAll = useCallback(async () => {
    const gen = generation.current;
    while (gen === generation.current && latest.current.completed < DEMO_STEPS.length) {
      if (!(await runNext())) return;
      // Pause so each step's change on the ledger can be seen.
      await new Promise<void>((resolve) => setTimeout(resolve, STEP_PAUSE_MS));
    }
  }, [runNext]);

  const reset = useCallback(() => {
    generation.current += 1;
    update(() => INITIAL);
  }, []);

  const tryAttack = useCallback(async (id: AttackId) => {
    const world = latest.current.world;
    if (!world) return;
    const gen = generation.current;
    const mark = (s: AttackState) => {
      if (gen === generation.current) update((st) => ({ ...st, attacks: { ...st.attacks, [id]: s } }));
    };
    mark({ status: 'running' });
    await nextFrame();
    try {
      mark({ status: 'done', ...(await runAttack(world, id)) });
    } catch (error) {
      mark({ status: 'error', message: messageOf(error) });
    }
  }, []);

  const reaudit = useCallback((tampered: boolean) => {
    const world = latest.current.world;
    if (!world?.audit) return;
    const out = audit(world, tampered);
    update((s) => ({ ...s, world: out.world, audit: { report: out.report, tampered } }));
  }, []);

  return { state, runNext, runAll, reset, tryAttack, reaudit };
};
