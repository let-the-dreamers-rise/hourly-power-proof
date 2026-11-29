// SPDX-License-Identifier: Apache-2.0
//
// A day as a ring of 24 hour marks, midnight at the top, the brand mark at
// full size. Each mark lights in amber by the share of that hour's load
// matched in that hour. It is a drawing only: every figure it shows is also
// given in text beside it.

import { useId } from 'react';

export const RING_CENTER = 200;
const R_INNER = 118;
const R_OUTER = 170;
const R_SUN = 190;

type Props = {
  readonly shares: readonly number[];
  /** Hours lit so far, 0..24; a fraction lights an hour part way. */
  readonly lit?: number;
  readonly showSun?: boolean;
  readonly className?: string;
};

const point = (hour: number, r: number) => {
  const a = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  return { x: RING_CENTER + r * Math.cos(a), y: RING_CENTER + r * Math.sin(a) };
};

/** The opacity of one hour's light when `lit` hours of the day have passed. */
export const litOpacity = (share: number, lit: number, hour: number): number =>
  share * Math.min(1, Math.max(0, lit - hour));

export const DayRing = ({ shares, lit = 24, showSun = false, className }: Props) => {
  const glowId = `ring-glow-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox="0 0 400 400"
      className={className ? `day-ring ${className}` : 'day-ring'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" className="glow-stop-in" />
          <stop offset="100%" className="glow-stop-out" />
        </radialGradient>
      </defs>
      <circle className="ring-glow" cx={RING_CENTER} cy={RING_CENTER} r={196} fill={`url(#${glowId})`} />
      <g className="ring-ticks">
        {shares.map((share, h) => {
          const a = point(h, R_INNER);
          const b = point(h, R_OUTER);
          return (
            <g key={h} data-hour={h}>
              <line className="tick-base" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              <line
                className="tick-light"
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                style={{ opacity: litOpacity(share, lit, h) }}
              />
            </g>
          );
        })}
      </g>
      {showSun && (
        <g className="sun">
          <circle className="sun-halo" cx={RING_CENTER} cy={RING_CENTER - R_SUN} r={20} />
          <circle className="sun-core" cx={RING_CENTER} cy={RING_CENTER - R_SUN} r={8} />
        </g>
      )}
    </svg>
  );
};
