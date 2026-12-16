import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency } from '../../../utils/format';
import RowActions from '../../sales-shared/components/RowActions';
import { BILLING_TONE } from '../constants';

const inr = (v) => formatCurrency(v, 'INR');

export default function ServiceTable({ rows, loading, filtered, onEdit, onDelete, onCreate }) {
  const columns = [
    {
      key: 'name',
      header: 'Service',
      className: 'wrap',
      render: (s) => (
        <div className="svc-name">
          <strong>{s.name}</strong>
          <small>{s.oem ? `OEM: ${s.oem} · ${s.code}` : s.code}</small>
        </div>
      ),
    },
    { key: 'category', header: 'Category', className: 'wrap', render: (s) => <span className="cell-muted">{s.category}</span> },
    { key: 'billing', header: 'Engagement / Billing', render: (s) => <Badge tone={BILLING_TONE[s.billing] || 'neutral'}>{s.billing}</Badge> },
    { key: 'unit', header: 'Unit' },
    { key: 'sac', header: 'SAC', render: (s) => <span className="num">{s.sac}</span> },
    { key: 'taxPercent', header: 'GST', align: 'right', render: (s) => `${s.taxPercent}%` },
    {
      key: 'rate',
      header: 'Indicative Rate',
      align: 'right',
      render: (s) => (
        <div className="svc-name">
          <strong className="num">{inr(s.rate)}</strong>
          {s.kind === 'product' && <small>+ OTC {inr(s.otc)} + Support {inr(s.support)}</small>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <RowActions
          actions={[
            { icon: 'edit', label: 'Edit', onClick: () => onEdit(s) },
            { icon: 'trash', label: 'Delete', onClick: () => onDelete(s), danger: true },
          ]}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      loading={loading}
      onRowClick={onEdit}
      empty={
        <EmptyState
          icon="shield"
          title={filtered ? 'No matching services' : 'No services yet'}
          message={filtered ? 'Try another category or search.' : 'Add the services and products you sell.'}
          action={!filtered && <Button variant="primary" icon="plus" onClick={onCreate}>Add Service</Button>}
        />
      }
    />
  );
}
