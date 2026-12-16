import Icon from '../../../components/ui/Icon';
import { formatCurrency, formatDate } from '../../../utils/format';
import './customerStatement.css';

const MONTH = (iso) => new Date(`${iso}T00:00:00`).toLocaleString('en-IN', { month: 'long', year: 'numeric' });

function periodLabel(from, to) {
  if (!from && !to) return 'All time';
  if (from && to && from.slice(0, 7) === to.slice(0, 7)) return MONTH(from);
  if (from && !to) return `From ${formatDate(from)}`;
  if (!from && to) return `Up to ${formatDate(to)}`;
  return `${formatDate(from)} – ${formatDate(to)}`;
}

/** Dr = customer still owes us; Cr = paid more than billed (advance). */
const drCr = (v, currency) => `${formatCurrency(Math.abs(v), currency)} ${v < 0 ? 'Cr' : 'Dr'}`;

/**
 * Customer balance statement under the Payment Received list, shown when the search
 * matches a customer. Figures follow the Receipt Date filter.
 */
export default function CustomerStatement({ statement: s }) {
  const period = periodLabel(s.from, s.to);
  const range = s.from || s.to ? `${s.from ? formatDate(s.from) : 'Beginning'} to ${s.to ? formatDate(s.to) : 'Today'}` : 'All transactions';

  return (
    <section className="cstmt" aria-label={`Balance statement for ${s.customerName}`}>
      <header className="cstmt__head">
        <span className="cstmt__icon">
          <Icon name="wallet" size={18} />
        </span>
        <h3 className="cstmt__title">Payment Balance Statement</h3>
        <span className="cstmt__chip">{s.customerName}</span>
        <span className="cstmt__chip cstmt__chip--period">{period}</span>
        <span className="cstmt__range">
          <Icon name="calendar" size={16} />
          Statement Period: <b>{range}</b>
        </span>
      </header>

      <div className="cstmt__body">
        <div className="cstmt__intro">
          <h4>Account Statement Summary</h4>
          <p>
            {s.from || s.to ? (
              <>Statement period reconciliation from <b>{s.from ? formatDate(s.from) : 'the beginning'}</b> to <b>{s.to ? formatDate(s.to) : 'today'}</b>.</>
            ) : (
              <>All proforma invoices and confirmed receipts of this customer. Pick a Receipt Date range above for a period statement.</>
            )}
          </p>
          <p className="cstmt__note">
            {s.receiptCount} confirmed receipt{s.receiptCount === 1 ? '' : 's'} in this period.
          </p>
        </div>

        <dl className="cstmt__box">
          <div className="cstmt__row">
            <dt>Opening Balance :</dt>
            <dd>{drCr(s.opening, s.currency)}</dd>
          </div>
          <div className="cstmt__row">
            <dt>
              Invoiced : <small>(Proforma raised in period)</small>
            </dt>
            <dd>{formatCurrency(s.invoiced, s.currency)}</dd>
          </div>
          <div className="cstmt__row">
            <dt>
              Total Payment Received : <small>(Received in period)</small>
            </dt>
            <dd className="cstmt__in">{formatCurrency(s.received, s.currency)}</dd>
          </div>
          <div className="cstmt__row cstmt__row--total">
            <dt>Outstanding Balance :</dt>
            <dd>{drCr(s.outstanding, s.currency)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
