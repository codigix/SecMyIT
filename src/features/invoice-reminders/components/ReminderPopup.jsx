import { useNavigate } from 'react-router-dom';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import { formatDate, formatMoney } from '../../../utils/format';
import { SALES_PATHS } from '../../sales-shared/constants';
import { reminderAction } from '../../sales-shared/utils/milestoneActions';
import { TYPE_BY_KEY } from '../constants';
import '../../sales-shared/sales.css';
import './reminderPopup.css';

const daysText = (d) => (d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Due today' : `in ${d}d`);
const daysTone = (d) => (d < 0 ? 'late' : d <= 7 ? 'soon' : 'ok');

/**
 * Next Invoice Reminder pop-up. Opens only from the header bell (never by itself):
 * milestones that need action now — PI due / overdue, payment overdue, sales invoice pending.
 */
export default function ReminderPopup({ open, urgent, onClose }) {
  const navigate = useNavigate();
  const go = (to) => {
    onClose();
    navigate(to);
  };
  if (!open) return null;

  const total = urgent.reduce((s, r) => s + r.amount, 0);
  const counts = ['overdue', 'due', 'to-invoice'].map((t) => ({ t, n: urgent.filter((r) => r.type === t).length })).filter((c) => c.n);

  return (
    <Modal
      open
      size="lg"
      title="Next Invoice Reminder"
      subtitle={urgent.length ? `${urgent.length} milestone(s) need action as per PO terms · ${formatMoney(total)}` : 'Nothing needs action right now'}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Close</Button>
          <Button variant="primary" icon="bell" onClick={() => go(SALES_PATHS.reminders)}>View all reminders</Button>
        </>
      }
    >
      <div className="rpop__summary">
        {counts.map(({ t, n }) => (
          <span key={t} className={`rpop__pill rpop__pill--${t}`}>
            <b>{n}</b> {TYPE_BY_KEY[t].label}
          </span>
        ))}
      </div>
      <ul className="rpop">
        {urgent.slice(0, 8).map((r) => {
          const a = reminderAction(r);
          return (
            <li key={r.key} className="rpop__item">
              <div className="rpop__main">
                <div className="rpop__top">
                  <Badge tone={TYPE_BY_KEY[r.type]?.tone}>{TYPE_BY_KEY[r.type]?.label}</Badge>
                  <span className={`due-chip due-chip--${daysTone(r.daysLeft)}`}>{daysText(r.daysLeft)}</span>
                </div>
                <strong>{r.customerName}</strong>
                <small>
                  {r.poCode}{r.customerPoNumber ? ` (${r.customerPoNumber})` : ''} · {r.milestone} · due {formatDate(r.dueDate)}
                </small>
              </div>
              <div className="rpop__side">
                <strong className="num">{formatMoney(r.amount, r.currency)}</strong>
                {a && (
                  <Button size="sm" variant={r.type === 'overdue' ? 'primary' : 'secondary'} icon={a.icon} onClick={() => go(a.to)}>
                    {a.label}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {urgent.length > 8 && <p className="rpop__more">+ {urgent.length - 8} more on the Invoice Reminders page</p>}
    </Modal>
  );
}
