import { formatDate } from '../../../utils/format';

/** Payment receipt → DocumentPreview props (detail page + print). */
export const toReceiptDocument = (r) => ({
  title: 'PAYMENT RECEIPT',
  number: r.code,
  status: r.status,
  currency: r.currency,
  billTo: r.billTo,
  partyLabel: 'Received From',
  meta: [
    { label: 'Receipt Date', value: formatDate(r.receiptDate) },
    { label: 'Payment Mode', value: r.mode },
    { label: 'Reference No.', value: r.referenceNo },
    { label: 'Credited To', value: r.bankAccountName || 'Cash' },
  ],
  refs: [
    { label: 'Proforma Invoice', value: r.piCode },
    { label: 'Customer PO No.', value: r.customerPoNumber },
    { label: 'Engagement', value: r.engagementName },
    { label: 'Sales Order', value: r.soCode },
    { label: 'Milestone', value: r.milestoneName },
  ],
  columns: [
    { key: 'description', label: 'Particulars' },
    { key: 'invoice', label: 'Invoice Amount', align: 'right', money: true },
    { key: 'previous', label: 'Previously Received', align: 'right', money: true },
    { key: 'amount', label: 'Received Now', align: 'right', money: true },
  ],
  rows: [
    {
      description: `${r.paymentType} payment against ${r.piCode} — ${[r.engagementName, r.milestoneName].filter(Boolean).join(', ')}`,
      invoice: r.invoiceAmount,
      previous: r.previousReceived,
      amount: r.amount,
    },
  ],
  totals: [
    { label: 'Invoice Amount', value: r.invoiceAmount },
    { label: 'Total Received', value: r.previousReceived + r.amount },
    { label: 'Remaining', value: r.remainingAmount },
    { label: 'Amount Received', value: r.amount, grand: true },
  ],
  wordsAmount: r.amount,
  notes: [{ label: 'Remarks', text: r.remarks }],
});
