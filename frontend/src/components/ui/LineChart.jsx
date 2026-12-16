import './charts.css';

const W = 640;
const PAD = { l: 58, r: 14, t: 14, b: 30 };

const niceMax = (max) => {
  if (max <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(max));
  return Math.ceil(max / step) * step;
};

/** Smooth path through points using horizontal-tangent cubic curves. */
const smooth = (pts) =>
  pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    return `${d} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, '');

/**
 * labels: x-axis labels.  series: [{ key, label, color, values[] }]
 * format: (number) => string for the y-axis and tooltips.
 */
export default function LineChart({ labels, series, height = 240, format = String }) {
  const H = height;
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 0));
  const x = (i) => PAD.l + (labels.length === 1 ? plotW / 2 : (i * plotW) / (labels.length - 1));
  const y = (v) => PAD.t + (1 - v / max) * plotH;
  const ticks = [0, 1, 2, 3, 4].map((t) => (max * t) / 4);
  const labelStep = Math.ceil(labels.length / 8); // keep the x-axis readable for long ranges

  return (
    <div className="lchart">
      <div className="lchart__legend">
        {series.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Trend chart">
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`area-${s.key}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="lchart__grid" />
            <text x={PAD.l - 10} y={y(t) + 4} textAnchor="end" className="lchart__tick">
              {format(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) => i % labelStep === 0 && (
          <text key={l + i} x={x(i)} y={H - 8} textAnchor="middle" className="lchart__tick">
            {l}
          </text>
        ))}

        {series.map((s) => {
          const pts = s.values.map((v, i) => [x(i), y(v)]);
          const line = smooth(pts);
          const area = `${line} L${pts[pts.length - 1][0]},${y(0)} L${pts[0][0]},${y(0)} Z`;
          return (
            <g key={s.key}>
              <path d={area} fill={`url(#area-${s.key})`} />
              <path d={line} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" />
              {pts.map(([px, py], i) => (
                <circle key={i} cx={px} cy={py} r="4" fill="#fff" stroke={s.color} strokeWidth="2">
                  <title>{`${s.label} · ${labels[i]}: ${format(s.values[i])}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
