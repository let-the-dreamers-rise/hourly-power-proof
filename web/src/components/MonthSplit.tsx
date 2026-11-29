// SPDX-License-Identifier: Apache-2.0
// One November as a single certificate period, then as its 720 hours.

import { useId } from 'react';

const DAYS = 30;
const HOURS = 24;

export const MonthSplit = () => {
  const patternId = `hours-${useId().replace(/:/g, '')}`;
  return (
    <figure className="month-split" data-reveal="month">
      <svg viewBox={`0 0 ${DAYS * HOURS} 56`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={patternId} width="1" height="56" patternUnits="userSpaceOnUse">
            <rect className="month-hour" width="0.5" height="56" />
          </pattern>
        </defs>
        <rect className="month-bar" x="0" y="6" width={DAYS * HOURS} height="44" rx="3" />
        <g>
          {Array.from({ length: DAYS }, (_, d) => (
            <rect
              key={d}
              className="month-day"
              x={d * HOURS + 1}
              y="6"
              width={HOURS - 2}
              height="44"
              fill={`url(#${patternId})`}
            />
          ))}
        </g>
      </svg>
      <figcaption>
        <span>A Non-Fossil Certificate: one record for the whole month</span>
        <span className="solar-text">Hourly claims: one a day, covering each of November&rsquo;s 720 hours</span>
      </figcaption>
    </figure>
  );
};
