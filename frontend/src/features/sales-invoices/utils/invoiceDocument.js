import { formatDate } from '../../../utils/format';
import { MILESTONE_COLUMNS, milestoneRow } from '../../sales-shared/utils/milestoneDocument';

/** Sales invoice → DocumentPreview props (detail page + print). */
export const toInvoiceDocument = (inv) => ({
  title: 'TAX INVOICE',
  number: inv.code,
  status: inv.status,
  currency: inv.currency,
  billTo: inv.billTo,
  meta: [
    { label: 'Invoice Date', value: formatDate(inv.invoiceDate) },
    { label: 'Due Date', value: formatDate(inv.dueDate) },
    { label: 'Payment Terms', value: inv.paymentTermName },
    { label: 'Payment Status', value: inv.paymentStatus },
  ],
  refs: [
    { label: 'Customer PO No.', value: inv.customerPoNumber },
    { label: 'Engagement', value: inv.engagementName },
    { label: 'Sales Order', value: inv.soCode },
    { label: 'Proforma Invoice', value: inv.piCode },
    { label: 'Milestone', value: `${inv.milestoneName} (${inv.milestonePercent}%)` },
  ],
  columns: MILESTONE_COLUMNS,
  rows: [milestoneRow(inv, { taxable: inv.amount, description: inv.description })],
  totals: [
    { label: 'Invoice Amount', value: inv.amount },
    { label: 'Tax / GST', value: inv.taxAmount },
    { label: 'Paid', value: inv.paidAmount },
    { label: 'Outstanding', value: inv.outstandingAmount },
    { label: 'Total Invoice Amount', value: inv.total, grand: true },
  ],
  wordsAmount: inv.total,
  notes: [],
});
