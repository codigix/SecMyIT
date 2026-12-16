import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate, todayISO } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import RowActions from '../../sales-shared/components/RowActions';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';

export default function PiTable({ list, handlers, onCreate }) {
  const today = todayISO();
  const late = (pi) => pi.balanceAmount > 0 && pi.dueDate < today && ['Submitted', 'Sent'].includes(pi.status);

  const columns = [
    { key: 'code', header: 'PI Number', render: (pi) => <DocRef code={pi.code} /> },
    { key: 'piDate', header: 'PI Date', render: (pi) => formatDate(pi.piDate) },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (pi) => <PartyCell name={pi.customerName} engagement={pi.engagementName} /> },
    { key: 'customerPoNumber', header: 'Customer PO No.', render: (pi) => <DocRef code={pi.customerPoNumber} sub={pi.poCode} to={`${SALES_PATHS.po}/${pi.poId}`} /> },
    { key: 'soCode', header: 'Sales Order No.', render: (pi) => <DocRef code={pi.soCode} to={`${SALES_PATHS.so}/${pi.salesOrderId}`} /> },
    { key: 'milestoneName', header: 'Milestone', render: (pi) => <DocRef code={pi.milestoneName} sub={`${pi.milestonePercent}%`} /> },
    { key: 'total', header: 'PI Amount', align: 'right', render: (pi) => <strong className="num">{formatCurrency(pi.total, pi.currency)}</strong> },
    { key: 'dueDate', header: 'Due Date', render: (pi) => <span className={late(pi) ? 'is-overdue' : ''}>{formatDate(pi.dueDate)}</span> },
    { key: 'paymentStatus', header: 'Payment Status', render: (pi) => <StatusBadge status={pi.paymentStatus} /> },
    { key: 'status', header: 'Status', render: (pi) => <StatusBadge status={pi.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (pi) => (
        <RowActions
          actions={[
            { icon: 'eye', label: 'View Details', onClick: () => handlers.view(pi) },
            { icon: 'edit', label: 'Edit', onClick: () => handlers.edit(pi), hidden: !pi.permissions.canEdit },
            { icon: 'check', label: 'Submit', onClick: () => handlers.submit(pi), hidden: !pi.permissions.canSubmit, primary: true },
            { icon: 'send', label: 'Send to Customer', onClick: () => handlers.send(pi), hidden: !pi.permissions.canSend, primary: true },
            { icon: 'printer', label: 'Generate PI PDF', onClick: () => handlers.print(pi) },
            { icon: 'wallet', label: 'Record Payment', onClick: () => handlers.pay(pi), hidden: !pi.permissions.canRecordPayment },
            { icon: 'trash', label: 'Delete', onClick: () => handlers.remove(pi), hidden: !pi.permissions.canDelete, danger: true },
          ]}
        />
      ),
    },
  ];

  const empty = (
    <EmptyState
      title={list.hasFilters ? 'No matching proforma invoices' : 'No proforma invoices yet'}
      message={list.hasFilters ? 'Try changing or clearing the filters.' : 'Raise a proforma invoice for a milestone of a confirmed sales order.'}
      action={!list.hasFilters && <Button variant="primary" icon="plus" onClick={onCreate}>Add Proforma Invoice</Button>}
    />
  );

  return <DataTable columns={columns} rows={list.rows} loading={list.loading} onRowClick={handlers.view} empty={empty} />;
}
