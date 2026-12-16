import Button from '../../../components/ui/Button';
import DataTable from '../../../components/ui/DataTable';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate, todayISO } from '../../../utils/format';
import DocRef from '../../sales-shared/components/DocRef';
import RowActions from '../../sales-shared/components/RowActions';
import PartyCell from '../../sales-shared/components/PartyCell';
import StatusBadge from '../../sales-shared/components/StatusBadge';
import { SALES_PATHS } from '../../sales-shared/constants';

export default function InvoiceTable({ list, handlers, onCreate }) {
  const today = todayISO();
  const money = (i, v) => <span className="num">{formatCurrency(v, i.currency)}</span>;

  const columns = [
    { key: 'code', header: 'Invoice No.', render: (i) => <DocRef code={i.code} sub={i.milestoneName} /> },
    { key: 'invoiceDate', header: 'Invoice Date', render: (i) => formatDate(i.invoiceDate) },
    { key: 'customerName', header: 'Customer Name', className: 'wrap', render: (i) => <PartyCell name={i.customerName} engagement={i.engagementName} /> },
    { key: 'customerPoNumber', header: 'Customer PO No.', render: (i) => <DocRef code={i.customerPoNumber} to={`${SALES_PATHS.po}/${i.poId}`} /> },
    { key: 'soCode', header: 'Sales Order', render: (i) => <DocRef code={i.soCode} to={`${SALES_PATHS.so}/${i.salesOrderId}`} /> },
    { key: 'piCode', header: 'Proforma', render: (i) => <DocRef code={i.piCode} to={`${SALES_PATHS.pi}/${i.piId}`} /> },
    { key: 'amount', header: 'Invoice Amt', align: 'right', render: (i) => money(i, i.amount) },
    { key: 'taxAmount', header: 'Tax', align: 'right', render: (i) => money(i, i.taxAmount) },
    { key: 'total', header: 'Total', align: 'right', render: (i) => <strong>{money(i, i.total)}</strong> },
    { key: 'dueDate', header: 'Due Date', render: (i) => <span className={i.outstandingAmount > 0 && i.dueDate < today ? 'is-overdue' : ''}>{formatDate(i.dueDate)}</span> },
    { key: 'paidAmount', header: 'Paid', align: 'right', render: (i) => <span className="is-positive">{money(i, i.paidAmount)}</span> },
    { key: 'outstandingAmount', header: 'Outstanding', align: 'right', render: (i) => <strong>{money(i, i.outstandingAmount)}</strong> },
    { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (i) => (
        <RowActions
          actions={[
            { icon: 'eye', label: 'View Details', onClick: () => handlers.view(i) },
            { icon: 'edit', label: 'Edit', onClick: () => handlers.edit(i), hidden: !i.permissions.canEdit },
            { icon: 'check', label: 'Submit Invoice', onClick: () => handlers.submit(i), hidden: !i.permissions.canSubmit, primary: true },
            { icon: 'send', label: 'Send to Customer', onClick: () => handlers.send(i), hidden: !i.permissions.canSend, primary: true },
            { icon: 'printer', label: 'Generate Invoice PDF', onClick: () => handlers.print(i) },
            { icon: 'trash', label: 'Delete', onClick: () => handlers.remove(i), hidden: !i.permissions.canDelete, danger: true },
          ]}
        />
      ),
    },
  ];

  const empty = (
    <EmptyState
      title={list.hasFilters ? 'No matching invoices' : 'No sales invoices yet'}
      message={list.hasFilters ? 'Try changing or clearing the filters.' : 'Raise the final invoice once a milestone’s proforma is paid.'}
      action={!list.hasFilters && <Button variant="primary" icon="plus" onClick={onCreate}>Add Sales Invoice</Button>}
    />
  );

  return <DataTable columns={columns} rows={list.rows} loading={list.loading} onRowClick={handlers.view} empty={empty} />;
}
