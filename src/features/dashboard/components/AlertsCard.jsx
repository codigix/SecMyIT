import { Link, useNavigate } from 'react-router-dom';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate, formatMoney } from '../../../utils/format';
import { TYPE_BY_KEY } from '../../invoice-reminders/constants';
import { reminderAction } from '../../sales-shared/utils/milestoneActions';
import { DASH_PATHS } from '../constants';

export const daysText = (d) => (d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Due today' : `in ${d}d`);
export const daysTone = (d) => (d < 0 ? 'late' : d <= 7 ? 'soon' : 'ok');

/** Pending invoice alerts (milestones to bill / collect / invoice) and vendor payments falling due. */
export default function AlertsCard({ alerts, payableAlerts }) {
  const navigate = useNavigate();
  const loading = !alerts;
  const empty = !loading && !alerts.length && !payableAlerts.length;

  return (
    <Card title="Pending Invoice Alerts" subtitle="Overdue, due within 15 days and invoices pending" actions={<Link className="link" to={DASH_PATHS.reminders}>View all</Link>}>
      {loading ? (
        <p className="muted">Loading…</p>
      ) : empty ? (
        <EmptyState icon="check" title="All caught up" message="No invoices or payments need attention." />
      ) : (
        <ul className="alerts">
          {alerts.map((r) => {
            const a = reminderAction(r);
            const t = TYPE_BY_KEY[r.type];
            return (
              <li key={r.key} className="alerts__item">
                <div className="alerts__main">
                  <div className="alerts__top">
                    <Badge tone={t?.tone}>{t?.label}</Badge>
                    <span className={`due-chip due-chip--${daysTone(r.daysLeft)}`}>{daysText(r.daysLeft)}</span>
                  </div>
                  <strong>{r.customerName}</strong>
                  <small>
                    {r.poCode} · {r.milestone} · due {formatDate(r.dueDate)}
                  </small>
                </div>
                <div className="alerts__side">
                  <strong className="num">{formatMoney(r.amount, r.currency)}</strong>
                  {a && (
                    <Button size="sm" variant={r.type === 'overdue' ? 'primary' : 'secondary'} icon={a.icon} onClick={() => navigate(a.to)}>
                      {a.label}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
          {payableAlerts.map((b) => (
            <li key={b.id} className="alerts__item">
              <div className="alerts__main">
                <div className="alerts__top">
                  <Badge tone="coral">Vendor Payment</Badge>
                  <span className={`due-chip due-chip--${daysTone(b.daysLeft)}`}>{daysText(b.daysLeft)}</span>
                </div>
                <strong>{b.vendorName}</strong>
                <small>
                  {b.code} · inv. {b.billNo} · due {formatDate(b.dueDate)}
                </small>
              </div>
              <div className="alerts__side">
                <strong className="num">{formatMoney(b.balance)}</strong>
                <Button size="sm" icon="wallet" onClick={() => navigate(DASH_PATHS.purchase)}>Pay</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
