import { useState } from 'react';
import ChartTooltip, { ChartLegend } from './ChartTooltip';
import { clampTip, columnPath, niceScale, useWidth } from './chartUtils';
import './charts.css';

const PAD = { l: 58, r: 8, t: 12, b: 28 };
const GAP = 2;

/**
 * Grouped columns. labels: x categories. series: [{ key, label, color, values[] }]
 * format: value → text (axis, tooltip, legend totals). Hover a month for all its values.
 */
export default function ColumnChart({ labels, series, format = String, height = 260, legendTotals = true }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const plotW = Math.max(width - PAD.l - PAD.r, 10);
  const plotH = height - PAD.t - PAD.b;
  const { max, ticks } = niceScale(Math.max(0, ...series.flatMap((s) => s.values)));
  const band = plotW / Math.max(labels.length, 1);
  const n = series.length;
  const barW = Math.max(Math.min(24, (band * 0.72 - GAP * (n - 1)) / n), 3);
  const groupW = n * barW + GAP * (n - 1);
  const y = (v) => PAD.t + plotH - (v / max) * plotH;

  return (
    <div className="chart">
      <ChartLegend items={series.map((s) => ({ ...s, value: legendTotals ? format(s.values.reduce((a, b) => a + b, 0)) : undefined }))} />
      <div className="chart__plot" ref={ref} onMouseLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={`Column chart: ${series.map((s) => s.label).join(', ')}`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} className={t === 0 ? 'chart__base' : 'chart__grid'} />
                <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="chart__tick">{format(t)}</text>
              </g>
            ))}
            {labels.map((label, i) => {
              const x0 = PAD.l + i * band + (band - groupW) / 2;
              return (
                <g key={label + i}>
                  {hover === i && <rect x={PAD.l + i * band + 2} y={PAD.t} width={band - 4} height={plotH} rx="6" className="chart__band" />}
                  {series.map((s, j) => (
                    <path key={s.key} d={columnPath(x0 + j * (barW + GAP), y(s.values[i]), barW, y(0) - y(s.values[i]))} fill={s.color} />
                  ))}
                  <text x={PAD.l + i * band + band / 2} y={height - 8} textAnchor="middle" className="chart__tick">{label}</text>
                  <rect x={PAD.l + i * band} y={PAD.t} width={band} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} />
                </g>
              );
            })}
          </svg>
        )}
        {hover !== null && (
          <ChartTooltip
            x={clampTip(PAD.l + hover * band + band / 2, width)}
            y={PAD.t}
            title={labels[hover]}
            rows={series.map((s) => ({ key: s.key, color: s.color, label: s.label, value: format(s.values[hover]) }))}
          />
        )}
      </div>
    </div>
  );
}
