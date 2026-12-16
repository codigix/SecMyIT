import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Icon from '../../../components/ui/Icon';
import { formatCompact } from '../../../utils/format';
import { DASH_PATHS } from '../constants';

/**
 * ERP – PO to Invoice process, with live counts at every step.
 * Steps 7–9 (next PI → next payment → next sales invoice) repeat 3–5 for each milestone.
 */
export default function WorkflowCard({ pipeline: p }) {
  const navigate = useNavigate();
  const steps = p
    ? [
        { n: 1, title: 'PO Received', icon: 'inbox', to: DASH_PATHS.po, value: `${p.received.count} POs`, sub: formatCompact(p.received.amount) },
        { n: 2, title: 'PO Entry in ERP', icon: 'file', to: DASH_PATHS.po, value: `${p.entry.registered} registered`, sub: p.entry.draft ? `${p.entry.draft} draft to submit` : 'Amount, terms & T&C' },
        { n: 3, title: 'Proforma Invoice', icon: 'receipt', to: DASH_PATHS.pi, value: `${p.piToRaise.count} to raise`, sub: formatCompact(p.piToRaise.amount), tone: p.piToRaise.count ? 'warn' : '' },
        { n: 4, title: 'Payment Received', icon: 'wallet', to: DASH_PATHS.payment, value: `${p.awaitingPayment.count} awaiting`, sub: formatCompact(p.awaitingPayment.amount), tone: p.awaitingPayment.count ? 'info' : '' },
        { n: 5, title: 'Sales Invoice', icon: 'tax', to: DASH_PATHS.invoice, value: `${p.toInvoice.count} to raise`, sub: formatCompact(p.toInvoice.amount), tone: p.toInvoice.count ? 'warn' : '' },
        { n: 6, title: 'Next Invoice Reminder', icon: 'bell', to: DASH_PATHS.reminders, value: `${p.reminders.count} alerts`, sub: 'Pop-up when due', tone: p.reminders.count ? 'alert' : '' },
      ]
    : [];

  return (
    <Card title="ERP – PO to Invoice Workflow" subtitle="Live position of every billing milestone. Click a step to open it.">
      {!p ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <ol className="flow">
            {steps.map((s) => (
              <li key={s.n}>
                <button type="button" className={`flow__step ${s.tone ? `flow__step--${s.tone}` : ''}`} onClick={() => navigate(s.to)}>
                  <span className="flow__num">{s.n}</span>
                  <span className="flow__icon"><Icon name={s.icon} size={18} /></span>
                  <strong className="flow__title">{s.title}</strong>
                  <span className="flow__value">{s.value}</span>
                  <small className="flow__sub">{s.sub}</small>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="flow-loop" onClick={() => navigate(DASH_PATHS.reminders)}>
            <Icon name="refresh" size={16} />
            <span>
              <b>Steps 7 – 9 repeat for every milestone:</b> Next Proforma Invoice → Payment Received → Next Sales Invoice
            </span>
            <span className="flow-loop__stats">
              <b>{p.nextMilestones.count}</b> upcoming ({formatCompact(p.nextMilestones.amount)}) · <b>{p.completed.count}</b> completed
            </span>
          </button>
        </>
      )}
    </Card>
  );
}
