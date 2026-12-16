import { Link, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatDate } from '../../../utils/format';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';

const daysLabel = (d) => (d < 0 ? `${Math.abs(d)}d past` : d === 0 ? 'Today' : `${d}d left`);
const daysTone = (d) => (d < 0 ? 'late' : d <= 7 ? 'soon' : 'ok');

/** Open engagements by completion / service end date. */
export default function UpcomingDeliveriesCard({ deliveries }) {
  const navigate = useNavigate();

  const columns = [
    { key: 'code', header: 'PO No.', render: (r) => <strong className="po-link">{r.code}</strong> },
    { key: 'customerName', header: 'Client / Engagement', render: (r) => <PartyCell name={r.customerName} engagement={r.engagementName} /> },
    { key: 'deliveryDate', header: 'Ends', render: (r) => formatDate(r.deliveryDate) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'daysLeft',
      header: 'Due',
      align: 'right',
      render: (r) => <span className={`due due--${daysTone(r.daysLeft)}`}>{daysLabel(r.daysLeft)}</span>,
    },
  ];

  return (
    <Card
      title={`Active Engagements${deliveries ? ` (${deliveries.length})` : ''}`}
      flush
      actions={<Link to={SALES_PATHS.po} className="link">View All</Link>}
    >
      {!deliveries ? (
        <p className="muted pad">Loading…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={deliveries}
          onRowClick={(r) => navigate(`${SALES_PATHS.po}/${r.id}`)}
          empty={<EmptyState icon="shield" title="No active engagements" message="No open customer POs." />}
        />
      )}
    </Card>
  );
}
