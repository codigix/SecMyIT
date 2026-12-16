import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatMoney } from '../../../utils/format';
import RowActions from '../../sales-shared/components/RowActions';

export default function CustomerTable({ rows, loading, filtered, onEdit, onToggle, onDelete, onCreate, onNewPo }) {
  const columns = [
    {
      key: 'name',
      header: 'Customer',
      className: 'wrap',
      render: (c) => (
        <div className="cust-cell">
          <span className="cust-avatar">{c.code?.slice(0, 3) || c.name.slice(0, 2).toUpperCase()}</span>
          <div className="svc-name">
            <strong>{c.name}</strong>
            <small>{[c.code, c.industry].filter(Boolean).join(' · ')}</small>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      className: 'wrap',
      render: (c) => (
        <div className="svc-name">
          <strong>{c.contactPerson || '—'}</strong>
          <small>{[c.phone, c.email].filter(Boolean).join(' · ') || 'No contact details'}</small>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'Location / GSTIN',
      render: (c) => (
        <div className="svc-name">
          <span>{[c.city, c.state].filter(Boolean).join(', ') || '—'}</span>
          <small className="num">{c.gstin || 'GSTIN not added'}</small>
        </div>
      ),
    },
    { key: 'creditDays', header: 'Credit', align: 'right', render: (c) => `${c.creditDays ?? 15} days` },
    {
      key: 'poValue',
      header: 'PO Value',
      align: 'right',
      render: (c) => (
        <div className="svc-name">
          <strong className="num">{formatMoney(c.business.poValue)}</strong>
          <small>{c.business.poCount} PO(s)</small>
        </div>
      ),
    },
    {
      key: 'outstanding',
      header: 'Outstanding',
      align: 'right',
      render: (c) => (
        <div className="svc-name">
          <span className="num">{formatMoney(c.business.outstanding)}</span>
          {c.business.overdue > 0 && <small className="text-bad">{formatMoney(c.business.overdue)} overdue</small>}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (c) => <Badge tone={c.status === 'Inactive' ? 'neutral' : 'green'}>{c.status || 'Active'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <RowActions
          actions={[
            { icon: 'plus', label: 'New Customer PO', onClick: () => onNewPo(c), primary: true, hidden: c.status === 'Inactive' },
            { icon: 'edit', label: 'Edit', onClick: () => onEdit(c) },
            { icon: c.status === 'Inactive' ? 'check' : 'close', label: c.status === 'Inactive' ? 'Mark Active' : 'Mark Inactive', onClick: () => onToggle(c) },
            { icon: 'trash', label: 'Delete', onClick: () => onDelete(c), danger: true, hidden: c.business.poCount > 0 },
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
          icon="users"
          title={filtered ? 'No matching customers' : 'No customers yet'}
          message={filtered ? 'Clear the filter or search.' : 'Add your customers to register their purchase orders.'}
          action={!filtered && <Button variant="primary" icon="plus" onClick={onCreate}>Add Customer</Button>}
        />
      }
    />
  );
}
