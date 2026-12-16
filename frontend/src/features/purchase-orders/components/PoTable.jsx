import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import ProgressBar from '../../sales-shared/components/ProgressBar';
import RowActions from '../../sales-shared/components/RowActions';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';

export default function PoTable({ list, onView, onEdit, onSubmit, onCreateOrder, onDelete, onCreate }) {
  const money = (po, v) => formatCurrency(v, po.currency);

  const columns = [
    { key: 'code', header: 'PO Number', render: (po) => <DocRef code={po.code} sub={po.salesOrder?.code || 'No sales order'} /> },
    { key: 'poDate', header: 'PO Date', render: (po) => formatDate(po.poDate) },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (po) => <PartyCell name={po.customerName} engagement={po.engagementName} /> },
    { key: 'customerPoNumber', header: 'Customer PO Ref' },
    { key: 'total', header: 'PO Amount', align: 'right', render: (po) => <strong className="num">{money(po, po.total)}</strong> },
    { key: 'paymentTermName', header: 'Payment Terms', className: 'wrap', render: (po) => <span className="cell-muted">{po.paymentTermName}</span> },
    { key: 'deliveryDate', header: 'Completion', render: (po) => formatDate(po.deliveryDate) },
    { key: 'billing', header: 'Billing Progress', render: (po) => <ProgressBar percent={po.billingPercent} /> },
    {
      key: 'balanceAmount',
      header: 'Pending',
      align: 'right',
      render: (po) => <span className={`num ${po.overdueAmount > 0 ? 'is-overdue' : ''}`}>{money(po, po.balanceAmount)}</span>,
    },
    { key: 'status', header: 'Status', render: (po) => <StatusBadge status={po.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (po) => (
        <RowActions
          actions={[
            { icon: 'eye', label: 'View Details', onClick: () => onView(po) },
            { icon: 'edit', label: 'Edit', onClick: () => onEdit(po), hidden: !po.permissions.canEdit },
            { icon: 'check', label: 'Submit PO', onClick: () => onSubmit(po), hidden: !po.permissions.canSubmit, primary: true },
            { icon: 'cart', label: 'Create Sales Order', onClick: () => onCreateOrder(po), hidden: !po.permissions.canCreateOrder, primary: true },
            { icon: 'trash', label: 'Delete', onClick: () => onDelete(po), hidden: !po.permissions.canDelete, danger: true },
          ]}
        />
      ),
    },
  ];

  const empty = (
    <EmptyState
      title={list.hasFilters ? 'No matching customer POs' : 'No customer POs yet'}
      message={list.hasFilters ? 'Try changing or clearing the filters.' : 'Register your first customer PO to start the sales workflow.'}
      action={!list.hasFilters && <Button variant="primary" icon="plus" onClick={onCreate}>Add Customer PO</Button>}
    />
  );

  return <DataTable columns={columns} rows={list.rows} loading={list.loading} onRowClick={onView} empty={empty} />;
}
