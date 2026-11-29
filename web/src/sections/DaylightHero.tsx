// SPDX-License-Identifier: Apache-2.0
//
// The hero shows the whole argument in one picture: the demo week sold as
// "100% renewable" by volume, then the same week hour by hour, while the
// factory's load curve never appears. Grid solar is real TEPCO data; the
// factory is synthetic, and the caption says so.

import { formatBps } from '@hourmark/sdk';
import { useRef, useState, type PointerEvent } from 'react';
import { DayRing, RING_CENTER } from '../components/DayRing';
import { STORY } from '../data/grid';
import { hourAtAngle, hourOfDayShare, runningHourlyBps } from '../lib/daylight';
import { hourLabel } from '../lib/format';
import { useHeroMotion } from '../motion/heroMotion';
import { useMotionAllowed } from '../motion/hooks';

const SHARES = hourOfDayShare(STORY.days);
const RUNNING = runningHourlyBps(STORY.days);
const DAY = { shares: SHARES, running: RUNNING } as const;
const VOLUME = formatBps(STORY.volumeBps);
const HOURLY = formatBps(STORY.hourlyBps);

/** Tells a pointer user what one hour got, as a share. Never the energy: that stays private. */
const HourReadout = ({ hour }: { readonly hour: number | null }) => (
  <p className="ring-hover mono" aria-hidden="true" data-shown={hour !== null}>
    {hour === null
      ? 'Point at an hour'
      : `${hourLabel(hour)}  ${Math.round((SHARES[hour] ?? 0) * 100)}% matched in that hour`}
  </p>
);

const Ring = ({ motion }: { readonly motion: boolean }) => {
  const [hour, setHour] = useState<number | null>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const scale = 400 / box.width;
    const dx = (e.clientX - box.left) * scale - RING_CENTER;
    const dy = (e.clientY - box.top) * scale - RING_CENTER;
    const r = Math.hypot(dx, dy);
    setHour(r > 100 && r < 200 ? hourAtAngle(dx, dy) : null);
  };
  return (
    <>
      <div className="ring-wrap" onPointerMove={onMove} onPointerLeave={() => setHour(null)}>
        <DayRing shares={SHARES} lit={motion ? 0 : 24} showSun={motion} />
        <div className="ring-readout" aria-hidden="true">
          <span className="ring-clock mono">{motion ? '00:00' : 'All 24 hours'}</span>
          <span className="ring-figure">{motion ? '0.00%' : HOURLY}</span>
          <span className="ring-caption">matched hour by hour</span>
        </div>
      </div>
      <HourReadout hour={hour} />
    </>
  );
};

export const DaylightHero = () => {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  useHeroMotion(root, DAY);

  return (
    <section className="hero night" aria-labelledby="hero-title" ref={root}>
      <div className="hero-track">
        <div className="hero-stage container">
          <div className="hero-copy">
            <p className="eyebrow">Hourly clean-power proofs on Midnight</p>
            <h1 id="hero-title">Prove every hour was clean. Keep the load curve private.</h1>
            <p className="lead">
              A solar contract sized to a factory&rsquo;s week makes it &ldquo;100% renewable&rdquo; on paper, while the
              night shift runs on the grid mix. Hourmark lets the factory prove the figure hour by hour, and that no
              certificate was counted twice, without publishing when its lines run.
            </p>
            <div className="hero-actions">
              <a className="button glow" href="#/demo">
                Run the demo factory
              </a>
              <a className="button secondary" href="#evidence">
                Audit the real claim
              </a>
            </div>
            <p className="muted small-text">The demo runs the real contract in your browser. No wallet, no sign-up.</p>
          </div>
          <figure className="hero-visual">
            <p className="claim-sold" aria-hidden="true">
              <span className="claim-figure">{VOLUME}</span> renewable by volume
            </p>
            <Ring motion={motion} />
            <figcaption className="hero-caption small-text">
              The demo week: certificates cover <strong>{VOLUME}</strong> of the factory&rsquo;s consumption by
              volume, but only <strong className="solar-text">{HOURLY}</strong> in the hour it was used. Each mark is
              one hour of the day; its light is the share of that hour matched across the week. Grid solar is real
              TEPCO data; the factory is synthetic.
            </figcaption>
          </figure>
          {motion && (
            <p className="scroll-hint mono" aria-hidden="true">
              Scroll to run the day
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
