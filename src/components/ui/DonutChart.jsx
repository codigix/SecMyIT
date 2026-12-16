import './charts.css';

const SIZE = 200;
const STROKE = 30;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

/**
 * segments: [{ key, label, value, color }]
 * center: { value, label } shown inside the ring.
 */
export default function DonutChart({ segments, center }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;

  return (
    <div className="donut">
      <div className="donut__ring">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Distribution chart">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="var(--neutral-soft)" strokeWidth={STROKE} />
          {total > 0 &&
            segments
              .filter((s) => s.value > 0)
              .map((s) => {
                const len = (s.value / total) * C;
                const circle = (
                  <circle
                    key={s.key}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={STROKE}
                    strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`}
                    strokeDashoffset={-offset}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                  >
                    <title>{`${s.label}: ${s.value}`}</title>
                  </circle>
                );
                offset += len;
                return circle;
              })}
        </svg>
        {center && (
          <div className="donut__center">
            <strong className="num">{center.value}</strong>
            <span>{center.label}</span>
          </div>
        )}
      </div>

      <ul className="donut__legend">
        {segments.map((s) => (
          <li key={s.key}>
            <i style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong className="num">{total ? `${((s.value / total) * 100).toFixed(1)}%` : '—'}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
