// @vitest-environment happy-dom
// SPDX-License-Identifier: Apache-2.0
// The story page as a visitor meets it: every section, its real figures and
// its controls, with reduced motion (the finished states) and with motion on.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { REPO_URL, TEST_COUNT } from '../src/data/project';

vi.mock('../src/live/useLiveLedger', () => ({
  useLiveLedger: () => ({ state: { status: 'loading' }, refresh: vi.fn() }),
}));

// happy-dom has no SVGTransformList.consolidate, which GSAP reads for SVG transforms.
const transformList = (globalThis as { SVGTransformList?: { prototype: Record<string, unknown> } }).SVGTransformList;
if (transformList && typeof transformList.prototype.consolidate !== 'function') {
  transformList.prototype.consolidate = () => ({ matrix: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } });
}

const matches = (query: string, reduce: boolean): boolean => {
  if (query.includes('prefers-reduced-motion: reduce')) return reduce;
  if (query.includes('prefers-reduced-motion: no-preference')) return !reduce;
  return query.includes('min-width');
};

const setMotion = (reduce: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: matches(query, reduce),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
};

const renderHome = () => {
  window.location.hash = '';
  return render(<App />);
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('story page, reduced motion', () => {
  it('shows the finished day in the hero, with the figures in text', () => {
    setMotion(true);
    renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Prove every hour was clean. Keep the load curve private.',
    );
    const caption = document.querySelector('.hero-caption')!.textContent!;
    expect(caption).toContain('100.00%');
    expect(caption).toContain('40.59%');
    expect(document.querySelector('.ring-figure')!.textContent).toBe('40.59%');
    expect(document.querySelector('.scroll-hint')).toBeNull();
    expect(document.querySelector('.sun')).toBeNull();
    const hero = document.querySelector('.hero') as HTMLElement;
    expect(within(hero).getByRole('link', { name: 'Run the demo factory' }).getAttribute('href')).toBe('#/demo');
    expect(within(hero).getByRole('link', { name: 'Audit the real claim' }).getAttribute('href')).toBe('#evidence');
  });

  it('reads one hour of the ring as a share under the pointer, never as energy', () => {
    setMotion(true);
    renderHome();
    const wrap = document.querySelector('.ring-wrap') as HTMLElement;
    Object.defineProperty(wrap, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400, x: 0, y: 0 }),
    });
    const readout = document.querySelector('.ring-hover') as HTMLElement;
    fireEvent.pointerMove(wrap, { clientX: 200, clientY: 350 });
    expect(readout.textContent).toMatch(/^12:00\s+\d+% matched in that hour$/);
    fireEvent.pointerMove(wrap, { clientX: 200, clientY: 50 });
    expect(readout.textContent).toMatch(/^00:00\s+0% matched in that hour$/);
    fireEvent.pointerMove(wrap, { clientX: 200, clientY: 200 });
    expect(readout.textContent).toBe('Point at an hour');
    fireEvent.pointerMove(wrap, { clientX: 200, clientY: 50 });
    fireEvent.pointerLeave(wrap);
    expect(readout.dataset.shown).toBe('false');
  });

  it('lists every Preview transaction once for readers, with a hidden copy for the loop', () => {
    setMotion(true);
    renderHome();
    const band = screen.getByRole('heading', { name: /proved and accepted on midnight preview/i }).closest('section')!;
    const [shown, copy] = band.querySelectorAll('ul');
    expect(shown!.querySelectorAll('li')).toHaveLength(10);
    expect(shown!.getAttribute('aria-hidden')).toBeNull();
    expect(copy!.getAttribute('aria-hidden')).toBe('true');
    const toggle = within(band).getByRole('button', { name: 'Pause' });
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toBe('Play');
    expect(band.querySelector('.marquee')!.getAttribute('data-paused')).toBe('true');
  });

  it('moves the before and after line with its slider', () => {
    setMotion(true);
    renderHome();
    const range = screen.getByRole('slider', { name: /volume view/i }) as HTMLInputElement;
    const box = range.closest('.compare') as HTMLElement;
    expect(box.style.getPropertyValue('--split')).toBe('0.5');
    fireEvent.input(range, { target: { value: '80' } });
    expect(box.style.getPropertyValue('--split')).toBe('0.8');
  });

  it('shows every layer of the claim and all four steps', () => {
    setMotion(true);
    renderHome();
    expect(document.querySelector('.story-stage')!.getAttribute('data-step')).toBe('4');
    const steps = document.querySelectorAll('.story-step');
    expect(steps).toHaveLength(4);
    steps.forEach((s) => expect(s.getAttribute('data-active')).toBe('true'));
    expect(document.querySelector('.stage-figure')!.textContent).toBe('44.78%');
  });

  it('states each rule with the message the contract refuses it with', () => {
    setMotion(true);
    renderHome();
    expect(document.querySelectorAll('.bento-card')).toHaveLength(6);
    for (const message of [
      'certificate is for another hour',
      'certificate belongs to another account',
      'certificate is not from a renewable source',
      'certificate already claimed',
      'match is overstated',
    ]) {
      expect(screen.getAllByText(message).length).toBeGreaterThan(0);
    }
  });

  it('recomputes the week as the contract grows, and the day as the day changes', () => {
    setMotion(true);
    renderHome();
    const figures = document.querySelector('.playground-figures') as HTMLElement;
    expect(figures.textContent).toContain('100.00%');
    expect(figures.textContent).toContain('40.59%');
    fireEvent.change(screen.getByRole('slider', { name: /solar contract size/i }), { target: { value: '300' } });
    expect(figures.textContent).toContain('300.00%');
    expect(figures.textContent).toContain('47.81%');
    const tuesday = within(document.querySelector('.playground') as HTMLElement).getByRole('button', { name: /^Tue/ });
    fireEvent.click(tuesday);
    expect(tuesday.getAttribute('aria-pressed')).toBe('true');
    expect(figures.textContent).toContain('Tue 17 Nov, hours in full');
  });

  it('counts the public run from its record, and links the code', () => {
    setMotion(true);
    renderHome();
    const stats = screen.getByRole('heading', { name: /the run on midnight preview, counted/i }).closest('section')!;
    for (const value of ['44.78%', '7', '48', '10', String(TEST_COUNT)]) {
      expect(within(stats).getAllByText(value).length).toBeGreaterThan(0);
    }
    expect(stats.querySelector('.count')!.textContent).toBe('44.78%');
    const close = screen.getByRole('heading', { name: /run the day yourself/i }).closest('section')!;
    expect(within(close).getByRole('link', { name: 'Read the code' }).getAttribute('href')).toBe(REPO_URL);
    expect(screen.getByText(/720 hours/)).toBeTruthy();
  });

  it('lights the visitor’s own hour in the footer', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 29, 15, 42));
    setMotion(true);
    renderHome();
    const strip = document.querySelector('.hour-strip') as HTMLElement;
    expect(strip.textContent).toContain('15:42');
    expect(strip.textContent).toContain('hour 16 of 24');
    expect(strip.querySelectorAll('.hour-ticks span.on')).toHaveLength(1);
    expect(strip.querySelectorAll('.hour-ticks span.past')).toHaveLength(15);
  });
});

describe('story page, motion allowed', () => {
  it('starts the day at midnight, then mounts and unmounts every animation cleanly', () => {
    setMotion(false);
    const { unmount } = renderHome();
    expect(document.querySelector('.ring-figure')!.textContent).toBe('0.00%');
    expect(document.querySelector('.ring-clock')!.textContent).toBe('00:00');
    expect(document.querySelector('.scroll-hint')).not.toBeNull();
    expect(document.querySelector('.sun')).not.toBeNull();
    expect(document.querySelector('.story-stage')!.getAttribute('data-step')).toBe('1');
    const range = screen.getByRole('slider', { name: /volume view/i }) as HTMLInputElement;
    const box = range.closest('.compare') as HTMLElement;
    expect(box.style.getPropertyValue('--split')).toBe('1');
    expect(range.value).toBe('100');
    fireEvent.input(range, { target: { value: '30' } });
    expect(box.style.getPropertyValue('--split')).toBe('0.3');
    act(() => unmount());
    expect(document.querySelector('.hero')).toBeNull();
  });
});
