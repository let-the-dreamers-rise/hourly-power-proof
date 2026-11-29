// SPDX-License-Identifier: Apache-2.0
//
// The toy: resize the solar contract and pick a day. Volume rises in step with
// the contract; the hourly figure barely moves, because the night shift has no
// sun. Every figure is computed with the claimDay circuit's rule on the demo
// week (real TEPCO-area solar, synthetic factory).

import { formatBps } from '@hourmark/sdk';
import { useMemo, useState } from 'react';
import { ChartLegend, HourChart } from '../components/HourChart';
import { HourTable } from '../components/HourTable';
import { STORY } from '../data/grid';
import { weekFigures } from '../lib/daylight';
import { dayLabel } from '../lib/format';

const MIN = 25;
const MAX = 300;
const STEP = 25;
const TRIPLE = weekFigures(STORY.days, 3000);

const DayPicker = ({ index, onPick }: { readonly index: number; readonly onPick: (i: number) => void }) => (
  <div role="group" aria-label="Choose a day" className="day-picker">
    {STORY.days.map((d, i) => (
      <button key={d.date} type="button" className="day-button" aria-pressed={i === index} onClick={() => onPick(i)}>
        <span>{dayLabel(d.date).split(' ')[0]}</span>
        <span className="mono">{formatBps(d.match.matchBps)}</span>
      </button>
    ))}
  </div>
);

export const Playground = () => {
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState(100);
  const week = useMemo(() => weekFigures(STORY.days, size * 10), [size]);
  const day = STORY.days[index]!;
  const figures = week.days[index]!;
  const summary = `${dayLabel(day.date)} with a contract at ${size}% of the week's consumption: ${formatBps(figures.matchBps)} matched hour by hour, ${figures.fullHours} of 24 hours in full.`;

  return (
    <section className="section" id="try" aria-labelledby="try-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Try it on the demo week</p>
          <h2 id="try-title" data-reveal="heading">
            Buy more solar. Watch what moves.
          </h2>
          <p className="lead">
            Triple the contract and the volume figure reads {formatBps(TRIPLE.volumeBps)}. Hour by hour it reaches only{' '}
            {formatBps(TRIPLE.hourlyBps)}: there is no sun on the night shift. That is why a buyer asking about hours
            asks a harder question, and why the answer is worth proving.
          </p>
        </div>
        <div className="card chart-card playground" data-reveal="item">
          <div className="playground-controls">
            <label className="size-control">
              <span className="control-label">
                Solar contract size <output className="mono">{size}%</output> of the week&rsquo;s consumption
              </span>
              <input
                type="range"
                min={MIN}
                max={MAX}
                step={STEP}
                value={size}
                onChange={(e) => setSize(Number(e.currentTarget.value))}
              />
            </label>
            <dl className="playground-figures" aria-live="polite">
              <div>
                <dt>By volume, the week</dt>
                <dd className="mono">{formatBps(week.volumeBps)}</dd>
              </div>
              <div className="solar">
                <dt>Hour by hour, the week</dt>
                <dd className="mono">{formatBps(week.hourlyBps)}</dd>
              </div>
              <div>
                <dt>{dayLabel(day.date)}, hours in full</dt>
                <dd className="mono">{figures.fullHours} of 24</dd>
              </div>
            </dl>
          </div>
          <DayPicker index={index} onPick={setIndex} />
          <HourChart loadWh={day.loadWh} certificateWh={figures.certificateWh} label={summary} />
          <ChartLegend />
          <HourTable loadWh={day.loadWh} certificateWh={figures.certificateWh} caption={summary} />
        </div>
        <p className="source-note muted">
          Certificate output follows TEPCO Power Grid&rsquo;s published Tokyo-area solar for each hour, scaled to a
          hypothetical PPA; 100% is the size that matches the week&rsquo;s consumption by volume. Factory load is
          synthetic: two shifts on weekdays, one on Saturday, base load on Sunday.
        </p>
      </div>
    </section>
  );
};
