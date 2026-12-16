/** Floating tooltip. rows: [{ key, color?, label, value, strong? }] */
export default function ChartTooltip({ x, y, title, rows }) {
  return (
    <div className="ctip" style={{ left: x, top: y }} role="tooltip">
      {title && <div className="ctip__title">{title}</div>}
      {rows.map((r) => (
        <div key={r.key} className={`ctip__row ${r.strong ? 'is-strong' : ''}`}>
          {r.color && <i style={{ background: r.color }} />}
          <span>{r.label}</span>
          <b className="num">{r.value}</b>
        </div>
      ))}
    </div>
  );
}

/** Legend row: swatch + name (+ optional value). Text keeps text colours; the swatch carries identity. */
export function ChartLegend({ items }) {
  return (
    <div className="clegend">
      {items.map((s) => (
        <span key={s.key} className="clegend__item">
          <i style={{ background: s.color }} className={s.line ? 'is-line' : ''} />
          {s.label}
          {s.value !== undefined && <b className="num">{s.value}</b>}
        </span>
      ))}
    </div>
  );
}
