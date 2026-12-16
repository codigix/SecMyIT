import { formatDate } from '../../../utils/format';
import { MILESTONE_COLUMNS, milestoneRow } from '../../sales-shared/utils/milestoneDocument';

/** Proforma invoice → DocumentPreview props (detail page + print). */
export const toProformaDocument = (pi) => ({
  title: 'PROFORMA INVOICE',
  number: pi.code,
  status: pi.status,
  currency: pi.currency,
  billTo: pi.billTo,
  meta: [
    { label: 'PI Date', value: formatDate(pi.piDate) },
    { label: 'Payment Due', value: formatDate(pi.dueDate) },
    { label: 'Payment Terms', value: pi.paymentTermName },
    { label: 'Payment Status', value: pi.paymentStatus },
  ],
  refs: [
    { label: 'Customer PO No.', value: pi.customerPoNumber },
    { label: 'Engagement', value: pi.engagementName },
    { label: 'Our PO Ref', value: pi.poCode },
    { label: 'Sales Order', value: pi.soCode },
    { label: 'Milestone', value: `${pi.milestoneName} (${pi.milestonePercent}%)` },
  ],
  columns: MILESTONE_COLUMNS,
  rows: [milestoneRow(pi, { taxable: pi.taxableAmount })],
  totals: [
    { label: 'Taxable Value', value: pi.taxableAmount },
    { label: 'Tax / GST', value: pi.taxAmount },
    { label: 'Total Amount', value: pi.total, grand: true },
  ],
  wordsAmount: pi.total,
  notes: [
    { label: 'Terms & Conditions', text: pi.terms },
    { label: 'Notes', text: pi.notes },
  ],
});
