import { withoutFileData } from '../../common/utils/attachment.js';
import { round2 } from '../../common/utils/money.js';
import { paymentStatusOf, receivedForPi } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS, isIssued } from '../sales-workflow/workflow.constants.js';

/** Paid amount comes from receipts against the linked proforma invoice. */
export function presentSalesInvoice(invoice, data, { full = false } = {}) {
  const paidAmount = Math.min(receivedForPi(data.receipts, invoice.piId), invoice.total);
  return {
    ...invoice,
    attachment: full ? invoice.attachment : withoutFileData(invoice.attachment),
    paidAmount,
    outstandingAmount: round2(Math.max(invoice.total - paidAmount, 0)),
    paymentStatus: paymentStatusOf(invoice.total, paidAmount),
    permissions: {
      canEdit: invoice.status === DOC_STATUS.DRAFT,
      canSubmit: invoice.status === DOC_STATUS.DRAFT,
      canSend: invoice.status === DOC_STATUS.SUBMITTED,
      canDelete: invoice.status === DOC_STATUS.DRAFT,
      canCancel: isIssued(invoice),
    },
  };
}
