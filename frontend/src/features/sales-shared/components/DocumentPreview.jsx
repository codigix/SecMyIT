import { amountInWords } from '../../../utils/amountInWords';
import { formatCurrency } from '../../../utils/format';
import { COMPANY } from '../constants';
import StatusBadge from './StatusBadge';

/**
 * Paper-style document used on detail pages and for print / "Save as PDF".
 * doc: {
 *   title, number, status, currency,
 *   meta: [{ label, value }],            right-hand header facts
 *   billTo: { name, address, city, gstin, email },
 *   refs: [{ label, value }],            references box (PO, SO, PI…)
 *   columns: [{ key, label, align }], rows: [{…}],
 *   totals: [{ label, value(number), grand? }],
 *   wordsAmount?: number, notes: [{ label, text }]
 * }
 */
export default function DocumentPreview({ doc }) {
  const money = (v) => formatCurrency(v, doc.currency);
  const billTo = doc.billTo || {};

  return (
    <article className="paper">
      <header className="paper__head">
        <div className="paper__brand">
          <img src="/logo.png" alt="" />
          <div>
            <strong>{COMPANY.name}</strong>
            <span className="paper__tagline">{COMPANY.tagline}</span>
            <span>{COMPANY.address}</span>
            <span>{[COMPANY.gstin && `GSTIN ${COMPANY.gstin}`, COMPANY.email, COMPANY.phone, COMPANY.website].filter(Boolean).join(' · ')}</span>
          </div>
        </div>
        <div className="paper__title">
          <h2>{doc.title}</h2>
          <span className="paper__no">{doc.number}</span>
          {doc.status && <StatusBadge status={doc.status} />}
        </div>
      </header>

      <section className="paper__parties">
        <div>
          <small>{doc.partyLabel || 'Bill To'}</small>
          <strong>{billTo.name}</strong>
          {billTo.address && <span>{billTo.address}</span>}
          {billTo.city && <span>{billTo.city}</span>}
          {billTo.gstin && <span>GSTIN {billTo.gstin}</span>}
        </div>
        <dl className="paper__meta">
          {doc.meta.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value || '—'}</dd>
            </div>
          ))}
        </dl>
      </section>

      {doc.refs?.length > 0 && (
        <section className="paper__refs">
          {doc.refs.map((r) => (
            <div key={r.label}>
              <small>{r.label}</small>
              <strong>{r.value || '—'}</strong>
            </div>
          ))}
        </section>
      )}

      <table className="paper__table">
        <thead>
          <tr>
            {doc.columns.map((c) => (
              <th key={c.key} style={{ textAlign: c.align }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((row, i) => (
            <tr key={i}>
              {doc.columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.align }}>
                  {c.money ? money(row[c.key]) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <section className="paper__bottom">
        <div className="paper__words">
          {doc.wordsAmount !== undefined && (
            <>
              <small>Amount in words</small>
              <p>{amountInWords(doc.wordsAmount, doc.currency)}</p>
            </>
          )}
          {doc.notes?.filter((n) => n.text).map((n) => (
            <div key={n.label} className="paper__note">
              <small>{n.label}</small>
              <p>{n.text}</p>
            </div>
          ))}
        </div>
        <dl className="paper__totals">
          {doc.totals.map((t) => (
            <div key={t.label} className={t.grand ? 'is-grand' : ''}>
              <dt>{t.label}</dt>
              <dd className="num">{money(t.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="paper__foot">
        <span>This is a computer-generated document.</span>
        <div className="paper__sign">
          <span>For {COMPANY.name}</span>
          <i />
          <small>Authorised Signatory</small>
        </div>
      </footer>
    </article>
  );
}
