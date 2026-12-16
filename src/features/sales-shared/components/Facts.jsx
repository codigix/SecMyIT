/** Read-only label/value grid. items: [{ label, value, wide? }] */
export default function Facts({ items, cols = 4 }) {
  return (
    <dl className="facts" style={{ '--cols': cols }}>
      {items.filter(Boolean).map((f) => (
        <div key={f.label} className={`fact ${f.wide ? 'fact--wide' : ''}`}>
          <dt>{f.label}</dt>
          <dd>{f.value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
