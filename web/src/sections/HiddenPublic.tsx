// SPDX-License-Identifier: Apache-2.0

type Row = { readonly item: string; readonly knows: string; readonly ledger: string; readonly isPublic: boolean };

const ROWS: readonly Row[] = [
  {
    item: 'Hourly load, 24 readings a day',
    knows: 'Factory, meter-data provider',
    ledger: 'A salted commitment only',
    isPublic: false,
  },
  {
    item: 'Which hours had certificates',
    knows: 'Factory',
    ledger: 'Nothing: every claim spends 24 slots, real or padding',
    isPublic: false,
  },
  {
    item: 'Certificate quantities, devices, holders',
    knows: 'Factory, registry',
    ledger: 'Commitments, and a one-time nullifier when used',
    isPublic: false,
  },
  {
    item: 'Supply point identity',
    knows: 'Factory, meter-data provider',
    ledger: 'Hashed inside the commitment',
    isPublic: false,
  },
  {
    item: 'Who made the claim',
    knows: 'Factory, and whoever it tells',
    ledger: 'A pseudonymous key, such as F-5EA9E0',
    isPublic: true,
  },
  { item: 'The day claimed', knows: 'Everyone', ledger: 'Start hour of the 24-hour period', isPublic: true },
  {
    item: 'Hourly match and hours matched in full',
    knows: 'Everyone',
    ledger: 'The figure, checked by the circuit',
    isPublic: true,
  },
  {
    item: 'That no certificate was used twice',
    knows: 'Everyone',
    ledger: 'Nullifiers anyone can check, across every buyer',
    isPublic: true,
  },
];

export const HiddenPublic = () => (
  <section className="section" id="private" aria-labelledby="private-title">
    <div className="container">
      <div className="section-head">
        <p className="eyebrow">Selective disclosure</p>
        <h2 id="private-title" data-reveal="heading">What stays private, what goes public</h2>
        <p className="lead">
          The meter-data provider and the registry see what they see today. Nobody else learns more than the figure the
          factory chooses to report.
        </p>
      </div>
      <div className="table-scroll card" data-reveal="item">
        <table className="disclosure-table">
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Who already knows it</th>
              <th scope="col">On the public ledger</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.item}>
                <th scope="row">{r.item}</th>
                <td>{r.knows}</td>
                <td>
                  <span className={r.isPublic ? 'chip' : 'chip ok'}>{r.isPublic ? 'Public' : 'Hidden'}</span>{' '}
                  {r.ledger}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="source-note muted">
        Claims made with the same key can be linked to each other. A factory that wants separate records per site can
        hold certificates under separate keys.
      </p>
    </div>
  </section>
);
