import { useState } from 'react';
import ChartTooltip, { ChartLegend } from './ChartTooltip';
import './charts.css';

/**
 * Horizontal stacked bars, one per row, all on one scale (longest row = full width).
 * parts: [{ key, label, color }] · rows: [{ key, label, sub?, values: { [partKey]: number } }]
 * The total sits at the bar tip; hover a row for every part.
 */
export default function StackedBars({ parts, rows, format = String, onRowClick }) {
  const [hover, setHover] = useState(null);
  const totalOf = (r) => parts.reduce((s, p) => s + (r.values[p.key] || 0), 0);
  const max = Math.max(1, ...rows.map(totalOf));

  return (
    <div className="chart">
      <ChartLegend items={parts} />
      <ul className="sbars">
        {rows.map((r) => {
          const total = totalOf(r);
          const visible = parts.filter((p) => r.values[p.key] > 0);
          return (
            <li
              key={r.key}
              className={`sbars__row ${onRowClick ? 'is-clickable' : ''}`}
              onMouseEnter={() => setHover(r.key)}
              onMouseLeave={() => setHover(null)}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
            >
              <div className="sbars__label">
                <strong>{r.label}</strong>
                {r.sub && <small>{r.sub}</small>}
              </div>
              <div className="sbars__track">
                <div className="sbars__bar" style={{ width: `${(total / max) * 100}%` }}>
                  {visible.map((p) => (
                    <span key={p.key} style={{ flex: `${r.values[p.key]} 1 0px`, background: p.color }} />
                  ))}
                </div>
                <b className="sbars__value num">{format(total)}</b>
              </div>
              {hover === r.key && (
                <ChartTooltip
                  x="50%"
                  y={0}
                  title={r.label}
                  rows={[
                    ...parts.map((p) => ({ key: p.key, color: p.color, label: p.label, value: format(r.values[p.key] || 0) })),
                    { key: 'total', label: 'Total', value: format(total), strong: true },
                  ]}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
