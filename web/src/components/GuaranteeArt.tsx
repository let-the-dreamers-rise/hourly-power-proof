// SPDX-License-Identifier: Apache-2.0
//
// One small looping drawing per guarantee on the story page. Drawings only:
// each card states its rule and the contract's refusal message in text.
// The loops live in bento.css, use transform and opacity only, and pause
// when the grid is off screen or the visitor asked for reduced motion.

import type { ReactNode } from 'react';

const Svg = ({ children }: { readonly children: ReactNode }) => (
  <svg viewBox="0 0 240 96" className="g-art" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const HOURS = ['12', '13', '14', '15', '16', '17', '18'];

export const SameHourArt = () => (
  <Svg>
    {HOURS.map((h, i) => (
      <g key={h}>
        <line className="g-tick" x1={24 + i * 32} y1={58} x2={24 + i * 32} y2={80} />
        <text className="g-label" x={24 + i * 32} y={94} textAnchor="middle">
          {h}
        </text>
      </g>
    ))}
    <line className="g-tick g-on" x1={88} y1={58} x2={88} y2={80} />
    <g className="g-move-hour">
      <rect className="g-chip" x={70} y={18} width={36} height={22} rx={5} />
      <text className="g-chip-text" x={88} y={33} textAnchor="middle">
        14
      </text>
    </g>
  </Svg>
);

export const OwnAccountArt = () => (
  <Svg>
    <rect className="g-slot" x={150} y={28} width={60} height={40} rx={6} />
    <g className="g-move-key">
      <circle className="g-key" cx={40} cy={48} r={12} />
      <rect className="g-key" x={50} y={44} width={44} height={8} rx={3} />
    </g>
    <g className="g-move-key-other">
      <circle className="g-key-other" cx={40} cy={48} r={12} />
      <rect className="g-key-other" x={50} y={44} width={44} height={8} rx={3} />
    </g>
  </Svg>
);

export const RenewableArt = () => (
  <Svg>
    <g className="g-pulse">
      <circle className="g-sun" cx={50} cy={48} r={14} />
    </g>
    <g className="g-pulse g-delay">
      <path className="g-wind" d="M106 40h34a7 7 0 1 0-7-7M106 52h46a7 7 0 1 1-7 7" />
    </g>
    <g className="g-fade">
      <path className="g-flame" d="M196 66c-12 0-18-9-14-19 3-8 10-11 9-20 9 5 17 15 15 26-1 8-5 13-10 13z" />
      <line className="g-strike" x1={176} y1={70} x2={216} y2={26} />
    </g>
  </Svg>
);

export const NeverTwiceArt = () => (
  <Svg>
    <circle className="g-ember-ring" cx={170} cy={48} r={22} />
    <circle className="g-ember" cx={170} cy={48} r={12} />
    <circle className="g-dot g-move-first" cx={40} cy={48} r={9} />
    <circle className="g-dot g-move-second" cx={40} cy={48} r={9} />
  </Svg>
);

export const PaddingArt = () => (
  <Svg>
    {Array.from({ length: 24 }, (_, i) => (
      <circle key={i} className="g-slot-dot" cx={24 + (i % 12) * 17.5} cy={i < 12 ? 34 : 64} r={5} />
    ))}
  </Svg>
);

export const ExactFigureArt = () => (
  <Svg>
    <text className="g-figure" x={120} y={60} textAnchor="middle">
      44.78%
    </text>
    <text className="g-figure g-ghost" x={120} y={60} textAnchor="middle">
      49.78%
    </text>
  </Svg>
);
