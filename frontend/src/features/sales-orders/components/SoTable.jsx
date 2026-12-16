import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import RowActions from '../../sales-shared/components/RowActions';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';

export default function SoTable({ list, onView, onEdit, onConfirm, onRaisePi, onDelete, onCreate }) {
  const money = (so, v) => <span className="num">{formatCurrency(v, so.currency)}</span>;

  const columns = [
    { key: 'code', header: 'Sales Order No.', render: (so) => <DocRef code={so.code} sub={`${so.milestones.length} milestones`} /> },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (so) => <PartyCell name={so.customerName} engagement={so.engagementName} /> },
    { key: 'customerPoNumber', header: 'Customer PO No.', render: (so) => <DocRef code={so.poCode} sub={so.customerPoNumber} to={`${SALES_PATHS.po}/${so.poId}`} /> },
    { key: 'orderDate', header: 'Order Date', render: (so) => formatDate(so.orderDate) },
    { key: 'orderAmount', header: 'Order Amount', align: 'right', render: (so) => <strong>{money(so, so.orderAmount)}</strong> },
    { key: 'invoicedAmount', header: 'Invoiced', align: 'right', render: (so) => money(so, so.invoicedAmount) },
    { key: 'receivedAmount', header: 'Payment Received', align: 'right', render: (so) => <span className="is-positive">{money(so, so.receivedAmount)}</span> },
    { key: 'balanceAmount', header: 'Balance', align: 'right', render: (so) => <strong>{money(so, so.balanceAmount)}</strong> },
    { key: 'status', header: 'Status', render: (so) => <StatusBadge status={so.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (so) => (
        <RowActions
          actions={[
            { icon: 'eye', label: 'View Details', onClick: () => onView(so) },
            { icon: 'edit', label: 'Edit', onClick: () => onEdit(so), hidden: !so.permissions.canEdit },
            { icon: 'check', label: 'Confirm Order', onClick: () => onConfirm(so), hidden: !so.permissions.canConfirm, primary: true },
            { icon: 'receipt', label: 'Raise Proforma', onClick: () => onRaisePi(so), hidden: !so.permissions.canRaisePi || !so.milestones.some((m) => m.stage === 'Pending'), primary: true },
            { icon: 'trash', label: 'Delete', onClick: () => onDelete(so), hidden: !so.permissions.canDelete, danger: true },
          ]}
        />
      ),
    },
  ];

  const empty = (
    <EmptyState
      title={list.hasFilters ? 'No matching sales orders' : 'No sales orders yet'}
      message={list.hasFilters ? 'Try changing or clearing the filters.' : 'Create a sales order from a submitted customer PO.'}
      action={!list.hasFilters && <Button variant="primary" icon="plus" onClick={onCreate}>Add Sales Order</Button>}
    />
  );

  return <DataTable columns={columns} rows={list.rows} loading={list.loading} onRowClick={onView} empty={empty} />;
}
