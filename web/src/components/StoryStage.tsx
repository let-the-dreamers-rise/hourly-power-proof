// SPDX-License-Identifier: Apache-2.0
//
// The pinned stage of "How it works": one ring for Monday 16 November, the
// day claimed on Midnight Preview. Each party adds one layer as its step
// scrolls past: the registry's certificate commitments, the meter's sealed
// readings, the factory's proved figure and nullifiers, the auditor's check.

import { formatBps } from '@hourmark/sdk';
import { DayRing } from './DayRing';
import { STORY } from '../data/grid';
import { dayFigures } from '../lib/daylight';

const MONDAY = STORY.days[0]!;
const FIGURES = dayFigures(MONDAY);
const SHARES = MONDAY.loadWh.map((load, h) => (load === 0n ? 0 : Number(FIGURES.matchedWh[h]! * 1000n / load) / 1000));
const CERT_HOURS = MONDAY.certificateWh.flatMap((wh, h) => (wh > 0n ? [h] : []));

const at = (hour: number, r: number) => {
  const a = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  return { x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a) };
};

const Overlay = () => (
  <svg viewBox="0 0 400 400" className="stage-overlay" aria-hidden="true" focusable="false">
    <g className="layer layer-1">
      {CERT_HOURS.map((h) => {
        const p = at(h, 188);
        return <circle key={h} className="cert-dot" cx={p.x} cy={p.y} r={6} />;
      })}
    </g>
    <g className="layer layer-2">
      <circle className="seal-band" cx={200} cy={200} r={100} />
    </g>
    <g className="layer layer-3">
      {Array.from({ length: 24 }, (_, h) => {
        const p = at(h, 86);
        return <circle key={h} className="nullifier-dot" cx={p.x} cy={p.y} r={3.5} />;
      })}
    </g>
  </svg>
);

export const StoryStage = ({ step }: { readonly step: number }) => (
  <div className="story-stage" data-step={step}>
    <div className="stage-ring">
      <DayRing shares={SHARES} className="layer-3-ring" />
      <Overlay />
      <div className="stage-center" aria-hidden="true">
        <span className="stage-line layer layer-2">24 readings, sealed</span>
        <span className="stage-figure layer layer-3">{formatBps(FIGURES.matchBps)}</span>
        <span className="stage-line layer layer-3">{FIGURES.fullHours} of 24 hours in full</span>
        <span className="chip ok layer layer-4">Checked against the ledger</span>
      </div>
    </div>
    <p className="stage-caption small-text muted">
      Monday 16 November, the day claimed on Midnight Preview: {CERT_HOURS.length} certificate commitments, 24 sealed
      readings, one public figure of {formatBps(FIGURES.matchBps)} and 24 nullifiers.
    </p>
  </div>
);
