// SPDX-License-Identifier: Apache-2.0
//
// One day, 24 hours. Each column splits into: energy matched by a certificate
// in the same hour (amber), load with no certificate that hour (grey), and
// certificate output beyond that hour's load (pale amber). The y axis is cut
// above the factory's peak so its profile stays readable; taller certificate
// columns are marked and labelled with their full value.

import { toMwh, hourLabel, formatEnergy } from '../lib/format';

type Props = {
  readonly loadWh: readonly bigint[];
  readonly certificateWh: readonly bigint[];
  /** Read aloud in place of the drawing. */
  readonly label: string;
};

const W = 720;
const H = 280;
const M = { top: 26, right: 8, bottom: 34, left: 40 };
const PLOT_W = W - M.left - M.right;
const PLOT_H = H - M.top - M.bottom;
const COL = PLOT_W / 24;
const BAR = COL * 0.7;
const HEADROOM = 1.7;

const niceStep = (max: number): number => {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
};

export const chartScale = (loadWh: readonly bigint[]) => {
  const peak = Math.max(...loadWh.map(toMwh), 0.001);
  const step = niceStep(peak * HEADROOM);
  const yMax = Math.ceil((peak * HEADROOM) / step) * step;
  return { yMax, ticks: Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step) };
};

export const HourChart = ({ loadWh, certificateWh, label }: Props) => {
  const { yMax, ticks } = chartScale(loadWh);
  const y = (mwh: number) => M.top + PLOT_H * (1 - Math.min(mwh, yMax) / yMax);
  const x = (h: number) => M.left + h * COL + (COL - BAR) / 2;

  return (
    <div className="chart-scroll">
    <svg className="hour-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <g className="grid" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} />
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
              {t === 0 ? '0' : t.toFixed(t < 1 ? 1 : 0)}
            </text>
          </g>
        ))}
        <text x={M.left - 8} y={M.top - 12} textAnchor="end">
          MWh
        </text>
      </g>
      {loadWh.map((loadRaw, h) => {
        const load = toMwh(loadRaw);
        const certRaw = certificateWh[h] ?? 0n;
        const cert = toMwh(certRaw);
        const matched = Math.min(load, cert);
        const full = certRaw > 0n && certRaw >= loadRaw;
        const clipped = cert > yMax;
        return (
          <g key={h} className="col">
            <title>
              {`${hourLabel(h)}: load ${formatEnergy(loadRaw)}, certificate ${certRaw > 0n ? formatEnergy(certRaw) : 'none'}, matched ${formatEnergy(certRaw < loadRaw ? certRaw : loadRaw)}`}
            </title>
            {cert > load && (
              <rect className="bar-surplus" x={x(h)} width={BAR} y={y(cert)} height={y(load) - y(cert)} />
            )}
            {load > matched && (
              <rect className="bar-unmatched" x={x(h)} width={BAR} y={y(load)} height={y(matched) - y(load)} />
            )}
            {matched > 0 && <rect className="bar-matched" x={x(h)} width={BAR} y={y(matched)} height={y(0) - y(matched)} />}
            {clipped && (
              <>
                <path className="break" d={`M${x(h) - 1} ${M.top + 7} l${BAR + 2} -5 M${x(h) - 1} ${M.top + 12} l${BAR + 2} -5`} />
                <text className="over-label" x={x(h) + BAR / 2} y={M.top - 6} textAnchor="middle">
                  {cert.toFixed(1)}
                </text>
              </>
            )}
            {full && <circle className="full-dot" cx={x(h) + BAR / 2} cy={H - M.bottom + 8} r={3} />}
          </g>
        );
      })}
      <g className="axis" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => i * 3).map((h) => (
          <text key={h} x={M.left + h * COL + COL / 2} y={H - 6} textAnchor="middle">
            {hourLabel(h)}
          </text>
        ))}
      </g>
    </svg>
    </div>
  );
};

export const ChartLegend = () => (
  <ul className="chart-legend" aria-label="Legend">
    <li>
      <span className="swatch matched" aria-hidden="true" /> Matched by a certificate from the same hour
    </li>
    <li>
      <span className="swatch unmatched" aria-hidden="true" /> Load with no certificate that hour
    </li>
    <li>
      <span className="swatch surplus" aria-hidden="true" /> Certificate output beyond that hour&rsquo;s load
    </li>
    <li>
      <span className="swatch dot" aria-hidden="true" /> Hour matched in full
    </li>
  </ul>
);
