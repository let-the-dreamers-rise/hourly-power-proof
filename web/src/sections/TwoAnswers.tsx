// SPDX-License-Identifier: Apache-2.0
import { useState } from 'react';
import { formatBps } from '@hourmark/sdk';
import { ChartLegend, HourChart } from '../components/HourChart';
import { HourTable } from '../components/HourTable';
import { STORY } from '../data/grid';
import { dayLabel } from '../lib/format';

export const TwoAnswers = () => {
  const [index, setIndex] = useState(0);
  const day = STORY.days[index]!;
  const summary = `${dayLabel(day.date)}: ${formatBps(day.match.matchBps)} matched hour by hour, ${day.match.fullHours} of 24 hours in full.`;

  return (
    <section className="section" aria-labelledby="answers-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">The gap hourly matching exposes</p>
          <h2 id="answers-title">One week, two answers</h2>
          <p className="lead">
            A solar contract sized to the week&rsquo;s consumption covers it 100% on paper. Hour by hour, the night shift
            and a cloudy Tuesday run on the grid mix. That gap is what hourly matching measures, and what a factory has to
            prove.
          </p>
        </div>
        <div className="card chart-card">
          <div className="chart-head">
            <div role="group" aria-label="Choose a day" className="day-picker">
              {STORY.days.map((d, i) => (
                <button
                  key={d.date}
                  type="button"
                  className="day-button"
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                >
                  <span>{dayLabel(d.date).split(' ')[0]}</span>
                  <span className="mono">{formatBps(d.match.matchBps)}</span>
                </button>
              ))}
            </div>
            <p className="chart-summary" aria-live="polite">
              <strong>{formatBps(day.match.matchBps)}</strong> matched hour by hour on {dayLabel(day.date)},{' '}
              <span className="mono">{String(day.match.fullHours)}</span> of 24 hours in full.
            </p>
          </div>
          <HourChart loadWh={day.loadWh} certificateWh={day.certificateWh} label={summary} />
          <ChartLegend />
          <HourTable loadWh={day.loadWh} certificateWh={day.certificateWh} caption={summary} />
        </div>
        <p className="source-note muted">
          Certificate output follows TEPCO Power Grid&rsquo;s published Tokyo-area solar for each hour, scaled to a
          hypothetical PPA. Factory load is synthetic: a two-shift plant on weekdays, one shift on Saturday, base load on
          Sunday.
        </p>
      </div>
    </section>
  );
};
