import { useState } from 'react';
import './charts.css';

const SIZE = 196;
const STROKE = 26;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

/**
 * Donut with a 2px surface gap between parts. Hovering a part (or its legend row)
 * shows it in the centre. segments: [{ key, label, value, color, sub? }]
 */
export default function RingChart({ segments, format = String, centerLabel = 'Total' }) {
  const [active, setActive] = useState(null);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const pct = (v) => (total ? `${((v / total) * 100).toFixed(v / total < 0.1 ? 1 : 0)}%` : '—');
  const shown = segments.find((s) => s.key === active);
  let offset = 0;

  return (
    <div className="ring">
      <div className="ring__chart">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Distribution">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="var(--neutral-soft)" strokeWidth={STROKE} />
          {total > 0 &&
            segments
              .filter((s) => s.value > 0)
              .map((s) => {
                const len = (s.value / total) * C;
                const dash = Math.max(len - 2, 0.5);
                const el = (
                  <circle
                    key={s.key}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={active === s.key ? STROKE + 6 : STROKE}
                    strokeDasharray={`${dash} ${C - dash}`}
                    strokeDashoffset={-offset}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                    opacity={active && active !== s.key ? 0.35 : 1}
                    style={{ transition: 'opacity .15s, stroke-width .15s', cursor: 'pointer' }}
                    onMouseEnter={() => setActive(s.key)}
                    onMouseLeave={() => setActive(null)}
                  />
                );
                offset += len;
                return el;
              })}
        </svg>
        <div className="ring__center">
          <small>{shown ? shown.label : centerLabel}</small>
          <strong className="num">{format(shown ? shown.value : total)}</strong>
          {shown && <span>{pct(shown.value)}</span>}
        </div>
      </div>
      <ul className="ring__legend">
        {segments.map((s) => (
          <li key={s.key} className={active === s.key ? 'is-active' : ''} onMouseEnter={() => setActive(s.key)} onMouseLeave={() => setActive(null)}>
            <i style={{ background: s.color }} />
            <span className="ring__name">
              {s.label}
              {s.sub && <small>{s.sub}</small>}
            </span>
            <b className="num">{format(s.value)}</b>
            <em className="num">{pct(s.value)}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}
