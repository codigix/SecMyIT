import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/ui/Icon';
import { formatMoney } from '../../../utils/format';
import { DASH_PATHS } from '../constants';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The 13 account figures, grouped the way accounts reads them. Every tile opens its list. */
const GROUPS = [
  {
    key: 'overview',
    title: 'Business Overview',
    tiles: [
      { key: 'totalPoAmount', label: 'Total PO Amount', icon: 'file', tone: 'blue', to: DASH_PATHS.po, hint: (k) => plural(k.count, 'registered PO') },
      { key: 'totalSalesInvoice', label: 'Total Sales Invoice', icon: 'tax', tone: 'purple', to: DASH_PATHS.invoice, hint: (k) => plural(k.count, 'invoice') },
      {
        key: 'invoiceToBeRaised',
        label: 'Invoice to be Raised',
        icon: 'flag',
        tone: 'orange',
        to: DASH_PATHS.reminders,
        hint: (k) => `${k.pi.count} PI due · ${k.salesInvoice.count} sales invoice`,
      },
      { key: 'currentYearTurnover', label: 'Current Year Turnover', icon: 'trendUp', tone: 'green', to: DASH_PATHS.invoice, hint: (k) => `${k.label} · excl. GST` },
      { key: 'lastYearTurnover', label: 'Last Year Turnover', icon: 'chart', tone: 'teal', to: DASH_PATHS.invoice, hint: (k) => `${k.label} · excl. GST` },
      {
        key: 'bankBalance',
        label: 'Current Bank Balance',
        icon: 'building',
        tone: 'blue',
        to: DASH_PATHS.banks,
        hint: (k) => (k.accounts.some((a) => !a.openingDate) ? 'Set opening balance →' : plural(k.count, 'account')),
      },
    ],
  },
  {
    key: 'receivable',
    title: 'Receivables (from customers)',
    tiles: [
      { key: 'amountReceivable', label: 'Amount Receivable', icon: 'wallet', tone: 'teal', to: DASH_PATHS.reminders, hint: (k) => `${plural(k.count, 'proforma')} unpaid` },
      { key: 'overdueReceivable', label: 'Overdue Receivable', icon: 'alert', tone: 'coral', to: DASH_PATHS.reminders, hint: (k) => `${plural(k.count, 'payment')} past due` },
      { key: 'upcomingOverdueReceivable', label: 'Upcoming Overdue Receivable', icon: 'clock', tone: 'orange', to: DASH_PATHS.reminders, hint: (k) => `${k.count} due in 15 days` },
    ],
  },
  {
    key: 'payable',
    title: 'Payables (to vendors)',
    tiles: [
      { key: 'totalPurchaseInvoice', label: 'Total Purchase Invoice', icon: 'cart', tone: 'purple', to: DASH_PATHS.purchase, hint: (k) => plural(k.count, 'invoice') },
      { key: 'amountPayable', label: 'Amount Payable', icon: 'receipt', tone: 'blue', to: DASH_PATHS.purchase, hint: (k) => `${plural(k.count, 'bill')} open` },
      { key: 'overduePayment', label: 'Overdue Payment', icon: 'alert', tone: 'coral', to: DASH_PATHS.purchase, hint: (k) => `${plural(k.count, 'bill')} past due` },
      { key: 'upcomingOverduePayment', label: 'Upcoming Overdue Payment', icon: 'clock', tone: 'orange', to: DASH_PATHS.purchase, hint: (k) => `${k.count} due in 15 days` },
    ],
  },
];

function Tile({ tile, kpi, onOpen }) {
  const alert = (tile.tone === 'coral' || tile.tone === 'orange') && kpi?.amount > 0;
  return (
    <button type="button" className={`acc-tile acc-tile--${tile.tone} ${alert ? 'acc-tile--alert' : ''}`} onClick={onOpen}>
      <span className="acc-tile__head">
        <span className="acc-tile__icon"><Icon name={tile.icon} size={17} /></span>
        <span className="acc-tile__label">{tile.label}</span>
      </span>
      <strong className="acc-tile__value num">{kpi ? formatMoney(kpi.amount) : '—'}</strong>
      <span className="acc-tile__hint">{kpi ? tile.hint(kpi) : ' '}</span>
    </button>
  );
}

export default function AccountKpis({ kpis }) {
  const navigate = useNavigate();
  return (
    <div className="acc-kpis">
      {GROUPS.map((g) => (
        <section key={g.key} className={`acc-group acc-group--${g.key}`}>
          <h2 className="acc-group__title">{g.title}</h2>
          <div className="acc-group__grid" style={{ '--n': g.tiles.length }}>
            {g.tiles.map((t) => (
              <Tile key={t.key} tile={t} kpi={kpis?.[t.key]} onOpen={() => navigate(t.to)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
