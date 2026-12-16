import { round2 } from '../../common/utils/money.js';
import { paymentStatusOf, receivedForPi } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS, isActive, isIssued } from '../sales-workflow/workflow.constants.js';

/** API shape of a proforma invoice: stored fields + money received + next allowed steps. */
export function presentProformaInvoice(pi, data) {
  const receivedAmount = receivedForPi(data.receipts, pi.id);
  const balanceAmount = round2(Math.max(pi.total - receivedAmount, 0));
  const invoice = data.invoices.find((i) => i.piId === pi.id && isActive(i)) || null;
  const hasReceipts = data.receipts.some((r) => r.piId === pi.id && isActive(r));
  const issued = isIssued(pi);

  return {
    ...pi,
    receivedAmount,
    balanceAmount,
    paymentStatus: paymentStatusOf(pi.total, receivedAmount),
    salesInvoice: invoice && { id: invoice.id, code: invoice.code, status: invoice.status },
    permissions: {
      canEdit: pi.status === DOC_STATUS.DRAFT,
      canSubmit: pi.status === DOC_STATUS.DRAFT,
      canSend: pi.status === DOC_STATUS.SUBMITTED,
      canDelete: pi.status === DOC_STATUS.DRAFT,
      canCancel: issued && !hasReceipts && !invoice,
      canRecordPayment: issued && balanceAmount > 0,
      canCreateInvoice: issued && !invoice,
    },
  };
}
