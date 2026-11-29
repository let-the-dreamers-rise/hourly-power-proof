// SPDX-License-Identifier: Apache-2.0
// The footer's living detail: the visitor's own day as 24 marks, this hour lit.

import { useEffect, useRef, useState } from 'react';
import { useInView } from '../motion/hooks';

const pad = (n: number): string => String(n).padStart(2, '0');

export const HourStrip = () => {
  const [now, setNow] = useState(() => new Date());
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const hour = now.getHours();
  return (
    <div className="hour-strip" ref={ref} data-inview={inView}>
      <div className="hour-ticks" aria-hidden="true">
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className={h === hour ? 'on' : h < hour ? 'past' : undefined} />
        ))}
      </div>
      <p className="small-text muted">
        It is <span className="mono">{`${pad(hour)}:${pad(now.getMinutes())}`}</span> where you are: hour {hour + 1} of
        24. Hourly matching asks about each one of them.
      </p>
    </div>
  );
};
