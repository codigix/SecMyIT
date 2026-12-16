import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate, formatMoney } from '../../../utils/format';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';
import { nextMilestoneAction } from '../../sales-shared/utils/milestoneActions';
import { daysText, daysTone } from './AlertsCard';

const money = (v) => formatMoney(v);

/** PO-wise billing and outstanding: one row per registered Customer PO. */
export default function PoBillingCard({ rows }) {
  const navigate = useNavigate();

  const columns = [
    {
      key: 'code',
      header: 'PO / Customer',
      className: 'wrap',
      render: (r) => (
        <div className="svc-name">
          <strong>{r.code} · {r.customerName}</strong>
          <small>{r.customerPoNumber || r.engagementName}</small>
        </div>
      ),
    },
    { key: 'total', header: 'PO Value', align: 'right', render: (r) => <strong className="num">{money(r.total)}</strong> },
    { key: 'billed', header: 'Billed (PI)', align: 'right', render: (r) => <span className="num">{money(r.billed)}</span> },
    { key: 'received', header: 'Received', align: 'right', render: (r) => <span className="num text-good">{money(r.received)}</span> },
    { key: 'receivable', header: 'Receivable', align: 'right', render: (r) => <span className="num">{money(r.receivable)}</span> },
    { key: 'toBill', header: 'Yet to Bill', align: 'right', render: (r) => <span className="num">{money(r.toBill)}</span> },
    {
      key: 'overdue',
      header: 'Overdue',
      align: 'right',
      render: (r) => (r.overdue > 0 ? <strong className="num text-bad">{money(r.overdue)}</strong> : <span className="muted">—</span>),
    },
    {
      key: 'progress',
      header: 'Collection',
      render: (r) => {
        const rest = Math.max(r.total - r.received - r.receivable, 0);
        return (
          <div className="mbar" title={`Received ${money(r.received)} · Receivable ${money(r.receivable)} · Yet to bill ${money(rest)} · ${r.milestonesDone}/${r.milestonesTotal} milestones done`}>
            <span className="mbar__seg">
              {r.received > 0 && <i style={{ flex: `${r.received} 1 0px`, background: 'var(--viz-1)' }} />}
              {r.receivable > 0 && <i style={{ flex: `${r.receivable} 1 0px`, background: 'var(--viz-2)' }} />}
              {rest > 0 && <i style={{ flex: `${rest} 1 0px`, background: 'var(--viz-3)' }} />}
            </span>
            <small>{r.milestonesDone}/{r.milestonesTotal}</small>
          </div>
        );
      },
    },
    {
      key: 'next',
      header: 'Next Milestone',
      render: (r) =>
        r.next ? (
          <div className="svc-name">
            <strong>{r.next.name}</strong>
            <small>
              <StatusBadge status={r.next.stage} /> <span className={`due-chip due-chip--${daysTone(r.next.daysLeft)}`}>{daysText(r.next.daysLeft)}</span>
            </small>
          </div>
        ) : (
          <StatusBadge status="Completed" />
        ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (r) => {
        const po = { id: r.id, status: r.status === 'Completed' ? 'Completed' : 'Submitted' };
        const a = r.next && nextMilestoneAction(po, { ...r.next, pi: r.next.piId ? { id: r.next.piId } : null });
        return a ? (
          <Button size="sm" variant={r.next.daysLeft < 0 ? 'primary' : 'secondary'} icon={a.icon} onClick={(e) => { e.stopPropagation(); navigate(a.to); }}>
            {a.label}
          </Button>
        ) : null;
      },
    },
  ];

  return (
    <Card flush title="PO-wise Billing & Outstanding" subtitle={rows ? `${rows.length} registered PO(s) · most overdue first · as of ${formatDate(new Date().toISOString())}` : ' '}>
      <DataTable
        columns={columns}
        rows={rows || []}
        loading={!rows}
        onRowClick={(r) => navigate(`${SALES_PATHS.po}/${r.id}`)}
        empty={<EmptyState icon="file" title="No registered POs" message="Submit a Customer PO to start billing." />}
      />
    </Card>
  );
}
