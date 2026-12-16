import { useState } from 'react';
import ChartTooltip, { ChartLegend } from './ChartTooltip';
import { clampTip, niceScale, useWidth } from './chartUtils';
import './charts.css';

const PAD = { l: 58, r: 70, t: 14, b: 28 };

/** Path through the non-null points, broken where data stops. */
const linePath = (pts) =>
  pts.reduce((d, p, i) => {
    if (!p) return d;
    const prev = pts[i - 1];
    return `${d}${prev ? 'L' : 'M'}${p[0]},${p[1]}`;
  }, '');

/**
 * Lines over time with a crosshair tooltip. series: [{ key, label, color, values[] (null = no data), dashed? }]
 * The last point of each line carries its value as a direct label.
 */
export default function TrendLine({ labels, series, format = String, height = 260 }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const plotW = Math.max(width - PAD.l - PAD.r, 10);
  const plotH = height - PAD.t - PAD.b;
  const { max, ticks } = niceScale(Math.max(0, ...series.flatMap((s) => s.values.filter((v) => v !== null))));
  const step = labels.length > 1 ? plotW / (labels.length - 1) : 0;
  const x = (i) => PAD.l + (labels.length > 1 ? i * step : plotW / 2);
  const y = (v) => PAD.t + plotH - (v / max) * plotH;

  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round((e.clientX - box.left - PAD.l) / (step || 1));
    setHover(Math.min(Math.max(i, 0), labels.length - 1));
  };

  return (
    <div className="chart">
      <ChartLegend items={series.map((s) => ({ ...s, line: true }))} />
      <div className="chart__plot" ref={ref} onMouseLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={`Line chart: ${series.map((s) => s.label).join(', ')}`} onMouseMove={onMove}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} className={t === 0 ? 'chart__base' : 'chart__grid'} />
                <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="chart__tick">{format(t)}</text>
              </g>
            ))}
            {labels.map((l, i) => (
              <text key={l + i} x={x(i)} y={height - 8} textAnchor="middle" className="chart__tick">{l}</text>
            ))}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + plotH} className="chart__cross" />}
            {series.map((s) => {
              const pts = s.values.map((v, i) => (v === null || v === undefined ? null : [x(i), y(v)]));
              const lastIdx = pts.reduce((k, p, i) => (p ? i : k), -1);
              const area = lastIdx > 0 ? `${linePath(pts)}L${pts[lastIdx][0]},${y(0)}L${pts.find(Boolean)[0]},${y(0)}Z` : '';
              return (
                <g key={s.key}>
                  {area && !s.dashed && <path d={area} fill={s.color} opacity="0.1" />}
                  <path d={linePath(pts)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? '6 4' : undefined} />
                  {lastIdx >= 0 && (
                    <>
                      <circle cx={pts[lastIdx][0]} cy={pts[lastIdx][1]} r="4.5" fill={s.color} stroke="var(--surface)" strokeWidth="2" />
                      <text x={pts[lastIdx][0] + 8} y={pts[lastIdx][1] + 4} className="chart__end">{format(s.values[lastIdx])}</text>
                    </>
                  )}
                  {hover !== null && pts[hover] && <circle cx={pts[hover][0]} cy={pts[hover][1]} r="5" fill={s.color} stroke="var(--surface)" strokeWidth="2" />}
                </g>
              );
            })}
          </svg>
        )}
        {hover !== null && (
          <ChartTooltip
            x={clampTip(x(hover), width)}
            y={PAD.t}
            title={labels[hover]}
            rows={series.map((s) => ({ key: s.key, color: s.color, label: s.label, value: s.values[hover] === null ? '—' : format(s.values[hover]) }))}
          />
        )}
      </div>
    </div>
  );
}
