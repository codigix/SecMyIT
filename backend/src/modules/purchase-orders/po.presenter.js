import { withoutFileData } from '../../common/utils/attachment.js';
import { buildPoLedger } from '../sales-workflow/billing.ledger.js';
import { MILESTONE_STAGE } from '../sales-workflow/workflow.constants.js';
import { PO_STATUS } from './po.constants.js';

/**
 * Stored status + billing state → the status users see.
 * A submitted (registered) PO is billed directly: In Progress once a proforma exists,
 * Completed when every milestone is invoiced and paid.
 */
function displayStatus(po, ledger) {
  if (po.status !== PO_STATUS.SUBMITTED) return po.status;
  if (ledger.completed) return PO_STATUS.COMPLETED;
  return ledger.hasBilling ? PO_STATUS.IN_PROGRESS : PO_STATUS.SUBMITTED;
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
      canRaisePi: billable && ledger.milestones.some((m) => m.stage === MILESTONE_STAGE.PENDING),
      canCancel: open && !ledger.hasBilling,
      canDelete: !ledger.hasBilling,
    },
  };
}
