import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/ui/Icon';
import { formatCompact, formatDate, formatMoney } from '../../../utils/format';
import { DASH_PATHS } from '../constants';

/** Turnover so far this FY vs the same months of last FY (from the cumulative series). */
function yoy(compare) {
  if (!compare) return null;
  const idx = compare.reduce((k, p, i) => (p.current !== null ? i : k), -1);
  if (idx < 0 || !compare[idx].last) return null;
  return ((compare[idx].current - compare[idx].last) / compare[idx].last) * 100;
}

/** The one headline figure (bank balance) and the money position around it. */
export default function HeroBanner({ data }) {
  const navigate = useNavigate();
  const k = data?.kpis;
  const change = yoy(data?.turnoverCompare);
  const recv = k?.amountReceivable.amount || 0;
  const pay = k?.amountPayable.amount || 0;
  const needsOpening = k?.bankBalance.accounts.some((a) => !a.openingDate);

  return (
    <section className="hero">
      <div className="hero__main">
        <span className="hero__eyebrow"><Icon name="building" size={15} /> Current Bank Balance</span>
        <strong className="hero__figure">{k ? formatMoney(k.bankBalance.amount) : '—'}</strong>
        <span className="hero__note">
          {k ? `${k.bankBalance.count} bank account(s) · as of ${formatDate(data.today)}` : 'Loading…'}
          {needsOpening && (
            <button type="button" className="hero__link" onClick={() => navigate(DASH_PATHS.banks)}>
              Set opening balance <Icon name="arrowRight" size={13} />
            </button>
          )}
        </span>
      </div>

      <div className="hero__stats">
        <button type="button" className="hero__stat" onClick={() => navigate(DASH_PATHS.reminders)}>
          <span><Icon name="download" size={14} /> To receive</span>
          <b>{k ? formatCompact(recv) : '—'}</b>
          <small>{k ? `${formatCompact(k.overdueReceivable.amount)} overdue` : ' '}</small>
        </button>
        <button type="button" className="hero__stat" onClick={() => navigate(DASH_PATHS.purchase)}>
          <span><Icon name="upload" size={14} /> To pay</span>
          <b>{k ? formatCompact(pay) : '—'}</b>
          <small>{k ? `${formatCompact(k.overduePayment.amount)} overdue` : ' '}</small>
        </button>
        <button type="button" className="hero__stat" onClick={() => navigate(DASH_PATHS.invoice)}>
          <span><Icon name="trendUp" size={14} /> {k?.currentYearTurnover.label || 'This FY'} turnover</span>
          <b>{k ? formatCompact(k.currentYearTurnover.amount) : '—'}</b>
          <small className={change === null ? '' : change >= 0 ? 'is-up' : 'is-down'}>
            {change === null ? 'excl. GST' : `${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(1)}% vs same period last FY`}
          </small>
        </button>
      </div>

      {k && recv + pay > 0 && (
        <div className="hero__split" aria-label={`Receivable ${formatMoney(recv)}, payable ${formatMoney(pay)}`}>
          <div className="hero__split-bar">
            <span style={{ flex: `${recv} 1 0px` }} className="is-in" />
            <span style={{ flex: `${pay} 1 0px` }} className="is-out" />
          </div>
          <small>
            Net position <b>{formatMoney(recv - pay)}</b> (receivable − payable)
          </small>
        </div>
      )}
    </section>
  );
}
