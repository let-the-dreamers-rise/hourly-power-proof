// @vitest-environment happy-dom
// SPDX-License-Identifier: Apache-2.0
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDemo } from '../src/demo/useDemo';
import { useRoute } from '../src/lib/route';
import { grid, share } from './grid';

const ctx = { date: '2026-11-16', share, grid };

describe('useDemo', () => {
  it('walks the six steps, then runs cheats and audits', async () => {
    const { result } = renderHook(() => useDemo(ctx));
    expect(result.current.state.completed).toBe(0);
    await act(async () => {
      await result.current.runNext();
    });
    expect(result.current.state.completed).toBe(1);
    expect(result.current.state.world?.events).toHaveLength(3);

    await act(async () => {
      await result.current.runAll();
    });
    const done = result.current.state;
    expect(done.completed).toBe(6);
    expect(done.busy).toBeNull();
    expect(done.audit?.report.ok).toBe(true);
    expect(done.changed).toEqual([]);

    await act(async () => {
      await result.current.runNext();
    });
    expect(result.current.state.completed).toBe(6);

    await act(async () => {
      await result.current.tryAttack('fossil');
    });
    const fossil = result.current.state.attacks.fossil;
    expect(fossil?.status === 'done' && fossil.error).toBe('certificate is not from a renewable source');

    act(() => result.current.reaudit(true));
    expect(result.current.state.audit?.tampered).toBe(true);
    expect(result.current.state.audit?.report.ok).toBe(false);

    act(() => result.current.reset());
    expect(result.current.state.completed).toBe(0);
    expect(result.current.state.world).toBeUndefined();
  });

  it('does nothing for cheats or audits before there is a world', async () => {
    const { result } = renderHook(() => useDemo(ctx));
    await act(async () => {
      await result.current.tryAttack('overstate');
    });
    act(() => result.current.reaudit(true));
    expect(result.current.state.attacks).toEqual({});
    expect(result.current.state.audit).toBeUndefined();
  });

  it('reports a failed attempt instead of throwing', async () => {
    const { result } = renderHook(() => useDemo(ctx));
    await act(async () => {
      await result.current.runNext();
    });
    await act(async () => {
      await result.current.tryAttack('overstate');
    });
    const attack = result.current.state.attacks.overstate;
    expect(attack?.status).toBe('error');
  });

  it('shows a step error with the message', async () => {
    const bad = { ...ctx, date: '2026-13-40' };
    const { result } = renderHook(() => useDemo(bad));
    await act(async () => {
      await result.current.runNext();
    });
    await act(async () => {
      await result.current.runNext();
    });
    expect(result.current.state.error).toBeTruthy();
    expect(result.current.state.completed).toBe(1);
  });
});

describe('useRoute', () => {
  it('follows the hash and scrolls to a section on the way home', async () => {
    window.location.hash = '#/demo';
    const { result } = renderHook(() => useRoute());
    expect(result.current).toBe('demo');
    const target = document.createElement('section');
    target.id = 'evidence';
    let scrolled = false;
    target.scrollIntoView = () => {
      scrolled = true;
    };
    document.body.append(target);
    await act(async () => {
      window.location.hash = '#evidence';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(result.current).toBe('home');
    expect(scrolled).toBe(true);
    await act(async () => {
      window.location.hash = '#evidence';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toBe('home');
  });
});
