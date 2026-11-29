// SPDX-License-Identifier: Apache-2.0
// The mark: a day as a ring of 24 hour ticks, some of them matched.

const MATCHED = new Set([8, 9, 10, 11, 12, 13, 14]);

export const Mark = ({ size = 28 }: { readonly size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
    {Array.from({ length: 24 }, (_, h) => {
      const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
      const r1 = 9;
      const r2 = 14.5;
      return (
        <line
          key={h}
          x1={16 + r1 * Math.cos(a)}
          y1={16 + r1 * Math.sin(a)}
          x2={16 + r2 * Math.cos(a)}
          y2={16 + r2 * Math.sin(a)}
          className={MATCHED.has(h) ? 'tick on' : 'tick'}
        />
      );
    })}
    <circle cx="16" cy="16" r="3.2" className="hub" />
  </svg>
);

export const Wordmark = () => (
  <a className="wordmark" href="#/" aria-label="Hourmark home">
    <Mark />
    <span>Hourmark</span>
  </a>
);
