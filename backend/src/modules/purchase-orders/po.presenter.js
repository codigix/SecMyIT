import { withoutFileData } from '../../common/utils/attachment.js';
import { buildPoLedger } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS } from '../sales-workflow/workflow.constants.js';
import { PO_STATUS } from './po.constants.js';

/** Stored status + sales order state → the status users see. */
function displayStatus(po, ledger) {
  if (po.status !== PO_STATUS.SUBMITTED || !ledger.salesOrder) return po.status;
  return ledger.salesOrder.status === DOC_STATUS.CLOSED ? PO_STATUS.COMPLETED : PO_STATUS.IN_PROGRESS;
}

/**
 * API shape of a PO: stored fields + live billing figures + what the user may do next.
 * `full` keeps the attachment data (detail view); lists only send the file name.
 */
export function presentPurchaseOrder(po, data, today, { full = false } = {}) {
  const ledger = buildPoLedger(po, data, today);
  const status = displayStatus(po, ledger);
  const open = po.status === PO_STATUS.DRAFT || po.status === PO_STATUS.SUBMITTED;
  // Only submitted POs are being billed; drafts and cancelled POs owe nothing yet.
  const billable = po.status === PO_STATUS.SUBMITTED;

  return {
    ...po,
    attachment: full ? po.attachment : withoutFileData(po.attachment),
    status,
    milestones: billable ? ledger.milestones : ledger.milestones.map((m) => ({ ...m, overdue: false })),
    salesOrder: ledger.salesOrder,
    amountReceived: ledger.received,
    invoicedAmount: ledger.invoiced,
    balanceAmount: po.status === PO_STATUS.CANCELLED ? 0 : ledger.pending,
    billingPercent: ledger.billingPercent,
    overdueAmount: billable ? ledger.overdueAmount : 0,
    permissions: {
      canEdit: open && !ledger.hasBilling,
      canSubmit: po.status === PO_STATUS.DRAFT,
      canCreateOrder: po.status === PO_STATUS.SUBMITTED && !ledger.salesOrder,
      canCancel: open && !ledger.hasBilling,
      canDelete: !ledger.salesOrder && !ledger.hasBilling,
    },
  };
}
