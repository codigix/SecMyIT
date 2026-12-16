import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import RowActions from '../../sales-shared/components/RowActions';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';

export default function PaymentTable({ list, handlers, onCreate }) {
  const money = (r, v) => <span className="num">{formatCurrency(v, r.currency)}</span>;

  const columns = [
    { key: 'code', header: 'Receipt Number', render: (r) => <DocRef code={r.code} sub={r.paymentType} /> },
    { key: 'receiptDate', header: 'Receipt Date', render: (r) => formatDate(r.receiptDate) },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (r) => <PartyCell name={r.customerName} engagement={r.engagementName} /> },
    { key: 'customerPoNumber', header: 'Customer PO No.', render: (r) => <DocRef code={r.customerPoNumber || r.poCode} sub={r.customerPoNumber && r.poCode} to={`${SALES_PATHS.po}/${r.poId}`} /> },
    { key: 'piCode', header: 'Proforma Invoice', render: (r) => <DocRef code={r.piCode} sub={r.milestoneName} to={`${SALES_PATHS.pi}/${r.piId}`} /> },
    { key: 'invoiceAmount', header: 'Invoice Amount', align: 'right', render: (r) => money(r, r.invoiceAmount) },
    { key: 'amount', header: 'Received', align: 'right', render: (r) => <strong className="is-positive">{money(r, r.amount)}</strong> },
    { key: 'remainingAmount', header: 'Remaining', align: 'right', render: (r) => money(r, r.remainingAmount) },
    { key: 'mode', header: 'Payment Mode', render: (r) => <DocRef code={r.mode} sub={r.referenceNo} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <RowActions
          actions={[
            { icon: 'eye', label: 'View Details', onClick: () => handlers.view(r) },
            { icon: 'edit', label: 'Edit', onClick: () => handlers.edit(r), hidden: !r.permissions.canEdit },
            { icon: 'check', label: 'Confirm Receipt', onClick: () => handlers.confirm(r), hidden: !r.permissions.canConfirm, primary: true },
            { icon: 'printer', label: 'Print Receipt', onClick: () => handlers.print(r) },
            { icon: 'trash', label: 'Delete', onClick: () => handlers.remove(r), hidden: !r.permissions.canDelete, danger: true },
          ]}
        />
      ),
    },
  ];

  const empty = (
    <EmptyState
      title={list.hasFilters ? 'No matching receipts' : 'No payments recorded yet'}
      message={list.hasFilters ? 'Try changing or clearing the filters.' : 'Record customer payments against submitted proforma invoices.'}
      action={!list.hasFilters && <Button variant="primary" icon="plus" onClick={onCreate}>Add Payment Received</Button>}
    />
  );

  return <DataTable columns={columns} rows={list.rows} loading={list.loading} onRowClick={handlers.view} empty={empty} />;
}
