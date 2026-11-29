// SPDX-License-Identifier: Apache-2.0
//
// Before and after: the same week as one block of energy (volume matching)
// and as its 168 hours (hourly matching). Dragging the horizon moves between
// them. Only transforms move; the slider is a real range input.

import { formatBps } from '@hourmark/sdk';
import { useRef, type CSSProperties } from 'react';
import { STORY } from '../data/grid';
import { weekHourShares } from '../lib/daylight';
import { dayLabel, formatEnergy } from '../lib/format';
import { DURATION, EASE, MOTION_OK, gsap, useGSAP } from '../motion/gsap';

const CELLS = weekHourShares(STORY.days);
const LOAD = STORY.days.reduce((a, d) => a + d.match.totalLoadWh, 0n);
const CERTS = STORY.days.reduce((a, d) => a + d.certificateWh.reduce((x, y) => x + y, 0n), 0n);
const VOLUME = formatBps(STORY.volumeBps);
const HOURLY = formatBps(STORY.hourlyBps);

const VolumePane = () => (
  <div className="compare-pane volume">
    <p className="compare-label">By volume</p>
    <div className="volume-block" aria-hidden="true" />
    <p className="compare-figure">{VOLUME}</p>
    <p className="compare-note small-text">
      {formatEnergy(CERTS)} of certificates against {formatEnergy(LOAD)} of consumption, totalled over the week
    </p>
  </div>
);

const HourlyPane = () => (
  <div className="compare-pane hourly">
    <p className="compare-label">Hour by hour</p>
    <div className="week-grid" aria-hidden="true">
      {STORY.days.map((d, row) => (
        <div key={d.date} className="week-row">
          <span className="week-day mono">{dayLabel(d.date).split(' ')[0]}</span>
          {CELLS.slice(row * 24, row * 24 + 24).map((s, h) => (
            <span key={h} className="week-cell" style={{ '--s': s } as CSSProperties} />
          ))}
        </div>
      ))}
    </div>
    <p className="compare-figure solar-text">{HOURLY}</p>
    <p className="compare-note small-text">Each of the 168 hours counts only certificates from that same hour</p>
  </div>
);

export const BeforeAfter = () => {
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const intro = useRef<gsap.core.Tween | null>(null);
  const touched = useRef(false);
  const setSplit = (value: number) => box.current?.style.setProperty('--split', String(value / 100));

  // The intro sweeps the line from the volume view to the middle, once, and
  // keeps the slider in step; the visitor's first drag ends it for good.
  useGSAP(
    () => {
      const el = box.current;
      if (!el || touched.current) return undefined;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const state = { split: 100 };
        intro.current = gsap.to(state, {
          split: 50,
          duration: DURATION.slow,
          ease: EASE.travel,
          scrollTrigger: { trigger: el, start: 'top 75%', once: true },
          onStart: () => setSplit(state.split),
          onUpdate: () => {
            setSplit(state.split);
            if (range.current) range.current.value = String(Math.round(state.split));
          },
        });
        setSplit(100);
        if (range.current) range.current.value = '100';
        return () => {
          if (touched.current) return;
          setSplit(50);
          if (range.current) range.current.value = '50';
        };
      });
      return () => mm.revert();
    },
    { scope: box },
  );

  const onInput = (value: number) => {
    touched.current = true;
    intro.current?.scrollTrigger?.kill();
    intro.current?.kill();
    setSplit(value);
  };

  return (
    <section className="section" id="gap" aria-labelledby="gap-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">The gap hourly matching exposes</p>
          <h2 id="gap-title" data-reveal="heading">
            Same week, same certificates, two answers
          </h2>
          <p className="lead">
            Totalled over the week, the solar contract covers every kilowatt-hour. Counted hour by hour, the night shift
            and a cloudy Tuesday run on the grid mix. Drag the line to move between the two views.
          </p>
        </div>
        <div className="compare card" ref={box} style={{ '--split': 0.5 } as CSSProperties}>
          <HourlyPane />
          <div className="compare-clip" aria-hidden="true">
            <div className="compare-inner">
              <VolumePane />
            </div>
          </div>
          <input
            ref={range}
            className="compare-range"
            type="range"
            min={0}
            max={100}
            defaultValue={50}
            aria-label="Share of the box showing the volume view; the rest shows hour by hour"
            onInput={(e) => onInput(Number(e.currentTarget.value))}
          />
          <div className="compare-handle" aria-hidden="true">
            <span />
          </div>
        </div>
        <p className="source-note muted">
          By volume: {VOLUME}. Hour by hour: {HOURLY}. Certificate output follows TEPCO Power Grid&rsquo;s published
          Tokyo-area solar for each hour, scaled to a hypothetical PPA; the factory&rsquo;s load is synthetic.
        </p>
      </div>
    </section>
  );
};
