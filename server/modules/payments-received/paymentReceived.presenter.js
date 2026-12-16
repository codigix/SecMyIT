import { withoutFileData } from '../../common/utils/attachment.js';
import { isSettled, round2, sumBy } from '../../common/utils/money.js';
import { confirmedReceipts } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS } from '../sales-workflow/workflow.constants.js';

/**
 * API shape of a receipt. previousReceived = other confirmed receipts on the same PI;
 * remainingAmount = what is still due on the PI after every confirmed receipt.
 */
export function presentPaymentReceived(receipt, data, { full = false } = {}) {
  const onPi = confirmedReceipts(data.receipts, receipt.piId);
  const previousReceived = sumBy(onPi.filter((r) => r.id !== receipt.id), (r) => r.amount);
  const totalReceived = sumBy(onPi, (r) => r.amount);

  return {
    ...receipt,
    proof: full ? receipt.proof : withoutFileData(receipt.proof),
    previousReceived,
    remainingAmount: round2(Math.max(receipt.invoiceAmount - totalReceived, 0)),
    paymentType: isSettled(previousReceived + receipt.amount, receipt.invoiceAmount) ? 'Full' : 'Partial',
    permissions: {
      canEdit: receipt.status === DOC_STATUS.DRAFT,
      canConfirm: receipt.status === DOC_STATUS.DRAFT,
      canDelete: receipt.status === DOC_STATUS.DRAFT,
      canCancel: receipt.status === DOC_STATUS.CONFIRMED,
    },
  };
}
