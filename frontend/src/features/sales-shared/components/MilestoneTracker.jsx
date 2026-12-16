import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { formatCurrency, formatDate } from '../../../utils/format';
import { SALES_PATHS } from '../constants';
import { nextMilestoneAction } from '../utils/milestoneActions';
import StatusBadge from './StatusBadge';

/**
 * Billing milestones of a PO with their documents and the next action.
 * po: { id, currency, salesOrder }   milestones: ledger milestones from the API.
 */
export default function MilestoneTracker({ po, milestones, showActions = true }) {
  const navigate = useNavigate();
  const money = (v) => formatCurrency(v, po.currency);

  return (
    <div className="table-wrap">
      <table className="table ms-table">
        <thead>
          <tr>
            <th>Milestone</th>
            <th>Due Date</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            <th style={{ textAlign: 'right' }}>Received</th>
            <th>Stage</th>
            <th>Documents</th>
            {showActions && <th style={{ textAlign: 'right' }}>Next Step</th>}
          </tr>
        </thead>
        <tbody>
          {milestones.map((m, i) => {
            const action = showActions ? nextMilestoneAction(po, m) : null;
            return (
              <tr key={m.id}>
                <td>
                  <div className="ms-name">
                    <span className="ms-name__no">{i + 1}</span>
                    <div>
                      <strong>{m.name}</strong>
                      <small>{m.percent}% of PO</small>
                    </div>
                  </div>
                </td>
                <td className={m.overdue ? 'is-overdue' : ''}>
                  {formatDate(m.dueDate)}
                  {m.overdue && <small className="ms-flag">Overdue</small>}
                </td>
                <td className="num" style={{ textAlign: 'right' }}><strong>{money(m.amount)}</strong></td>
                <td className="num" style={{ textAlign: 'right' }}>{money(m.received)}</td>
                <td><StatusBadge status={m.stage} /></td>
                <td>
                  <div className="ms-docs">
                    {m.pi ? <Link to={`${SALES_PATHS.pi}/${m.pi.id}`}>{m.pi.code}</Link> : <span className="muted">—</span>}
                    {m.receipts?.map((r) => (
                      <Link key={r.id} to={`${SALES_PATHS.payment}/${r.id}`}>{r.code}</Link>
                    ))}
                    {m.invoice && <Link to={`${SALES_PATHS.invoice}/${m.invoice.id}`}>{m.invoice.code}</Link>}
                  </div>
                </td>
                {showActions && (
                  <td style={{ textAlign: 'right' }}>
                    {action ? (
                      <Button size="sm" variant={m.overdue ? 'primary' : 'secondary'} icon={action.icon} onClick={() => navigate(action.to)}>
                        {action.label}
                      </Button>
                    ) : (
                      <span className="muted">{m.stage === 'Completed' ? 'Done' : '—'}</span>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
