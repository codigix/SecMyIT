import { useNavigate } from 'react-router-dom';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';
import { reminderAction } from '../../sales-shared/utils/milestoneActions';
import { TYPE_BY_KEY } from '../constants';

const daysText = (d) => (d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? 'Today' : `in ${d}d`);
const daysTone = (d) => (d < 0 ? 'late' : d <= 7 ? 'soon' : 'ok');

export default function ReminderTable({ items, loading, filtered }) {
  const navigate = useNavigate();

  const columns = [
    { key: 'type', header: 'Reminder', render: (r) => <Badge tone={TYPE_BY_KEY[r.type]?.tone}>{TYPE_BY_KEY[r.type]?.label}</Badge> },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (r) => <PartyCell name={r.customerName} engagement={r.engagementName} /> },
    { key: 'poCode', header: 'PO Number', render: (r) => <DocRef code={r.poCode} sub={r.customerPoNumber} to={`${SALES_PATHS.po}/${r.poId}`} /> },
    { key: 'soCode', header: 'Sales Order', render: (r) => (r.soCode ? <DocRef code={r.soCode} to={`${SALES_PATHS.so}/${r.salesOrderId}`} /> : <span className="muted">—</span>) },
    { key: 'milestone', header: 'Milestone', render: (r) => <DocRef code={r.milestone} sub={r.piCode} /> },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <strong className="num">{formatCurrency(r.amount, r.currency)}</strong> },
    { key: 'dueDate', header: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'daysLeft', header: 'When', render: (r) => <span className={`due-chip due-chip--${daysTone(r.daysLeft)}`}>{daysText(r.daysLeft)}</span> },
    { key: 'stage', header: 'Stage', render: (r) => (r.stage ? <StatusBadge status={r.stage} /> : <span className="muted">—</span>) },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (r) => {
        const a = reminderAction(r);
        return a ? (
          <Button size="sm" variant={r.type === 'overdue' || r.type === 'due' ? 'primary' : 'secondary'} icon={a.icon} onClick={(e) => { e.stopPropagation(); navigate(a.to); }}>
            {a.label}
          </Button>
        ) : null;
      },
    },
  ];

  const empty = (
    <EmptyState
      icon="check"
      title={filtered ? 'Nothing in this group' : 'All caught up'}
      message={filtered ? 'Clear the filter to see every reminder.' : 'No milestones need billing or follow-up right now.'}
    />
  );

  return <DataTable columns={columns} rows={items} rowKey="key" loading={loading} onRowClick={(r) => navigate(`${SALES_PATHS.po}/${r.poId}`)} empty={empty} />;
}
