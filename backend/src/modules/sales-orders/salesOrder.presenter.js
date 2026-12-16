import { round2 } from '../../common/utils/money.js';
import { buildPoLedger } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS, isActive } from '../sales-workflow/workflow.constants.js';

/** API shape of a sales order: stored fields + live billing from its customer PO. */
export function presentSalesOrder(so, data, today) {
  const po = data.pos.find((p) => p.id === so.poId) || null;
  const ledger = po ? buildPoLedger(po, data, today) : null;
  const orderAmount = po ? po.total : so.orderAmount;
  const receivedAmount = ledger?.received ?? 0;
  const hasPis = data.pis.some((p) => p.salesOrderId === so.id && isActive(p));

  return {
    ...so,
    orderAmount,
    invoicedAmount: ledger?.invoiced ?? 0,
    receivedAmount,
    balanceAmount: round2(Math.max(orderAmount - receivedAmount, 0)),
    billingPercent: ledger?.billingPercent ?? 0,
    milestones: ledger?.milestones ?? [],
    po: po && {
      id: po.id,
      code: po.code,
      customerPoNumber: po.customerPoNumber,
      poDate: po.poDate,
      validityDate: po.validityDate,
      deliveryDate: po.deliveryDate,
      subtotal: po.subtotal,
      taxTotal: po.taxTotal,
      total: po.total,
    },
    permissions: {
      canEdit: so.status === DOC_STATUS.DRAFT,
      canConfirm: so.status === DOC_STATUS.DRAFT,
      canDelete: so.status === DOC_STATUS.DRAFT,
      canCancel: so.status === DOC_STATUS.CONFIRMED && !hasPis,
      canRaisePi: so.status === DOC_STATUS.CONFIRMED,
    },
  };
}
