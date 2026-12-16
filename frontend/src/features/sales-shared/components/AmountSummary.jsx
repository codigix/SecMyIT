/** Money breakdown box. rows: [{ label, value, grand?, tone? }] — values already formatted. */
export default function AmountSummary({ rows }) {
  return (
    <dl className="totals">
      {rows.filter(Boolean).map((r) => (
        <div key={r.label} className={`${r.grand ? 'totals__grand' : ''} ${r.tone ? `totals--${r.tone}` : ''}`}>
          <dt>{r.label}</dt>
          <dd className="num">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
