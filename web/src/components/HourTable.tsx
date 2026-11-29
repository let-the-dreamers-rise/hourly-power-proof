// SPDX-License-Identifier: Apache-2.0
// The chart's numbers as a table, for screen readers and for anyone checking.

import { formatEnergy, hourLabel } from '../lib/format';

type Props = {
  readonly loadWh: readonly bigint[];
  readonly certificateWh: readonly bigint[];
  readonly caption: string;
};

export const HourTable = ({ loadWh, certificateWh, caption }: Props) => (
  <details className="hour-table">
    <summary>Show the 24 hourly values</summary>
    <div className="table-scroll">
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Load</th>
            <th scope="col">Certificate</th>
            <th scope="col">Matched</th>
          </tr>
        </thead>
        <tbody>
          {loadWh.map((load, h) => {
            const cert = certificateWh[h] ?? 0n;
            const matched = cert < load ? cert : load;
            return (
              <tr key={h}>
                <th scope="row" className="mono">
                  {hourLabel(h)}
                </th>
                <td className="mono">{formatEnergy(load)}</td>
                <td className="mono">{cert > 0n ? formatEnergy(cert) : '–'}</td>
                <td className="mono">{formatEnergy(matched)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </details>
);
