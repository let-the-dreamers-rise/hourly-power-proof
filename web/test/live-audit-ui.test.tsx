// @vitest-environment happy-dom
// SPDX-License-Identifier: Apache-2.0
// The audit card on the Evidence section, driven the way a visitor drives it.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { decodeContractAction } from '../src/live/liveLedger';
import type { PublishedAudit } from '../src/live/liveAudit';
import { LiveAudit } from '../src/sections/LiveAudit';

const ADDRESS = '644c2efbab3ec19f1c7c9f958d8642394b5d013278c0e721fb9a0446fdcea331';
const live = decodeContractAction(
  JSON.parse(readFileSync(resolve(process.cwd(), 'test', 'fixtures', 'preview-contract-action.json'), 'utf8')),
);
const audits: PublishedAudit[] = ['2026-11-16', '2026-11-17'].map((date) => ({
  date,
  text: readFileSync(resolve(process.cwd(), '..', 'deployments', 'preview-audit', `${date}.json`), 'utf8'),
  url: `/audit/${date}.json`,
}));

afterEach(cleanup);

const renderCard = (props: Partial<Parameters<typeof LiveAudit>[0]> = {}) =>
  render(<LiveAudit live={live} readStatus="ready" address={ADDRESS} audits={audits} networkTitle="Midnight Preview" {...props} />);

describe('LiveAudit', () => {
  it('checks the chosen claim against the ledger it was given, then an altered copy', () => {
    renderCard();
    expect(screen.queryByText('Verified')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /check against the live ledger/i }));
    expect(screen.getByText('Verified')).toBeTruthy();
    expect(screen.getByText(/Recomputed from the openings/).textContent).toContain('44.78%');
    expect(screen.getByRole('img', { name: /hourly readings/i })).toBeTruthy();
    expect((screen.getByRole('link', { name: /download this audit package/i }) as HTMLAnchorElement).href).toContain(
      '/audit/2026-11-16.json',
    );

    fireEvent.click(screen.getByRole('button', { name: /halve the 02:00 reading/i }));
    expect(screen.getByText(/checks failed/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /check the real package again/i }));
    expect(screen.getByText('Verified')).toBeTruthy();
  });

  it('clears a result once the ledger has been read again', () => {
    const { rerender } = renderCard();
    fireEvent.click(screen.getByRole('button', { name: /check against the live ledger/i }));
    expect(screen.getByText('Verified')).toBeTruthy();
    rerender(
      <LiveAudit live={{ ...live }} readStatus="ready" address={ADDRESS} audits={audits} networkTitle="Midnight Preview" />,
    );
    expect(screen.getByText('Verified')).toBeTruthy();
    const reread = decodeContractAction(
      JSON.parse(readFileSync(resolve(process.cwd(), 'test', 'fixtures', 'preview-contract-action.json'), 'utf8')),
    );
    rerender(<LiveAudit live={reread} readStatus="ready" address={ADDRESS} audits={audits} networkTitle="Midnight Preview" />);
    expect(screen.queryByText('Verified')).toBeNull();
  });

  it('starts over when another day is chosen', () => {
    renderCard();
    fireEvent.click(screen.getByRole('button', { name: /check against the live ledger/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Tue/ }));
    expect(screen.getByRole('button', { name: /^Tue/ }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText('Verified')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /check against the live ledger/i }));
    expect(screen.getByText(/Recomputed from the openings/).textContent).toContain('9.61%');
  });

  it('waits for the ledger read, and says so when the read failed', () => {
    const { rerender } = renderCard({ live: undefined, readStatus: 'loading' });
    const button = screen.getByRole('button', { name: /waiting for the ledger/i });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(button);
    expect(screen.queryByText('Verified')).toBeNull();

    rerender(
      <LiveAudit live={undefined} readStatus="error" address={ADDRESS} audits={audits} networkTitle="Midnight Preview" />,
    );
    expect(screen.getByText(/could not be read, so there is nothing to check against/i)).toBeTruthy();
  });

  it('shows an unreadable package as an error, not a crash', () => {
    renderCard({ audits: [{ date: '2026-11-16', text: '{', url: '' }] });
    fireEvent.click(screen.getByRole('button', { name: /check against the live ledger/i }));
    expect(screen.getByRole('alert').textContent).toContain('could not be read');
  });
});
