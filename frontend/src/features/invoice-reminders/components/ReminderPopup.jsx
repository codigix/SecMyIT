import { useEffect, useMemo, useState } from 'react';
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

const STORE_KEY = 'ledgerly.reminderPopup';
const SNOOZE_MINUTES = 60;

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** { date, seen: [keys], snoozeUntil } — "seen" resets every day so reminders pop up again tomorrow. */
function readStore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    return s.date === localToday() ? s : { date: localToday(), seen: [], snoozeUntil: 0 };
  } catch {
    return { date: localToday(), seen: [], snoozeUntil: 0 };
  }
}
const writeStore = (s) => localStorage.setItem(STORE_KEY, JSON.stringify(s));

const daysText = (d) => (d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Due today' : `in ${d}d`);
const daysTone = (d) => (d < 0 ? 'late' : d <= 7 ? 'soon' : 'ok');

/**
 * Next Invoice Reminder pop-up. Opens automatically when a milestone needs action
 * (PI due / overdue, payment overdue, sales invoice pending) that the user has not
 * yet acknowledged today — e.g. right after a payment makes the sales invoice due.
 */
export default function ReminderPopup({ urgent, loaded }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  // Re-check only when the set of reminders actually changes (it is refetched on every navigation).
  const signature = urgent.map((r) => r.key).join('|');
  const keys = useMemo(() => (signature ? signature.split('|') : []), [signature]);
  const [fresh, setFresh] = useState([]);

  useEffect(() => {
    if (!loaded || !keys.length) return;
    const store = readStore();
    if (Date.now() < (store.snoozeUntil || 0)) return;
    const unseen = keys.filter((k) => !store.seen.includes(k));
    if (unseen.length) {
      setFresh(unseen);
      setOpen(true);
    }
  }, [loaded, keys]);

  const acknowledge = (extra = {}) => {
    const store = readStore();
    writeStore({ ...store, seen: [...new Set([...store.seen, ...keys])], ...extra });
    setOpen(false);
  };
  const snooze = () => {
    writeStore({ ...readStore(), snoozeUntil: Date.now() + SNOOZE_MINUTES * 60000 });
    setOpen(false);
  };
  const go = (to) => {
    acknowledge();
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
      subtitle={`${urgent.length} milestone(s) need action as per PO terms · ${formatMoney(total)}`}
      onClose={() => acknowledge()}
      footer={
        <>
          <Button onClick={snooze}>Remind me in 1 hour</Button>
          <Button onClick={() => acknowledge()}>Dismiss for today</Button>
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
            <li key={r.key} className={`rpop__item ${fresh.includes(r.key) ? 'is-new' : ''}`}>
              <div className="rpop__main">
                <div className="rpop__top">
                  <Badge tone={TYPE_BY_KEY[r.type]?.tone}>{TYPE_BY_KEY[r.type]?.label}</Badge>
                  <span className={`due-chip due-chip--${daysTone(r.daysLeft)}`}>{daysText(r.daysLeft)}</span>
                  {fresh.includes(r.key) && <span className="rpop__new">New</span>}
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
