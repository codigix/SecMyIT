import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/format';
import RowActions from '../../sales-shared/components/RowActions';
import StatusBadge from '../../sales-shared/components/StatusBadge';

const inr = (v) => formatCurrency(v, 'INR');
const dueText = (b) => {
  if (b.balance <= 0) return null;
  if (b.daysLeft < 0) return { text: `${Math.abs(b.daysLeft)}d overdue`, tone: 'late' };
  if (b.daysLeft === 0) return { text: 'Due today', tone: 'soon' };
  return { text: `in ${b.daysLeft}d`, tone: b.dueSoon ? 'soon' : 'ok' };
};

export default function PurchaseInvoiceTable({ rows, loading, filtered, onEdit, onPay, onDelete, onCreate }) {
  const columns = [
    {
      key: 'code',
      header: 'Purchase Invoice',
      render: (b) => (
        <div className="svc-name">
          <strong>{b.code}</strong>
          <small>Vendor inv. {b.billNo}</small>
        </div>
      ),
    },
    {
      key: 'vendorName',
      header: 'Vendor / Supplier',
      className: 'wrap',
      render: (b) => (
        <div className="svc-name">
          <strong>{b.vendorName}</strong>
          <small>{[b.category, b.vendorGstin].filter(Boolean).join(' · ') || '—'}</small>
        </div>
      ),
    },
    { key: 'billDate', header: 'Invoice Date', render: (b) => formatDate(b.billDate) },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (b) => {
        const d = dueText(b);
        return (
          <div className="svc-name">
            <span>{formatDate(b.dueDate)}</span>
            {d && <span className={`due-chip due-chip--${d.tone}`}>{d.text}</span>}
          </div>
        );
      },
    },
    { key: 'total', header: 'Total (incl. GST)', align: 'right', render: (b) => <strong className="num">{inr(b.total)}</strong> },
    { key: 'paid', header: 'Paid', align: 'right', render: (b) => <span className="num">{inr(b.paid)}</span> },
    { key: 'balance', header: 'Payable', align: 'right', render: (b) => <strong className={`num ${b.overdue ? 'text-danger' : ''}`}>{inr(b.balance)}</strong> },
    { key: 'paymentStatus', header: 'Status', render: (b) => <StatusBadge status={b.paymentStatus} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (b) => (
        <RowActions
          actions={[
            { icon: 'wallet', label: 'Record Payment', onClick: () => onPay(b), primary: true, hidden: !b.permissions.canPay },
            { icon: 'edit', label: 'Edit', onClick: () => onEdit(b) },
            { icon: 'trash', label: 'Delete', onClick: () => onDelete(b), danger: true, hidden: !b.permissions.canDelete },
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
          icon="receipt"
          title={filtered ? 'No matching purchase invoices' : 'No purchase invoices yet'}
          message={filtered ? 'Clear the filter or search.' : 'Enter vendor / supplier bills to track Amount Payable and overdue payments.'}
          action={!filtered && <Button variant="primary" icon="plus" onClick={onCreate}>Add Purchase Invoice</Button>}
        />
      }
    />
  );
}
