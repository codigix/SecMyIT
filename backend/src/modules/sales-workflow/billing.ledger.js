import { isSettled, round2, sumBy } from '../../common/utils/money.js';
import { DOC_STATUS, MILESTONE_STAGE as STAGE, PAYMENT_STATUS, isActive, isIssued } from './workflow.constants.js';

/** Pure billing maths over a loadSalesData() snapshot. No I/O. */

const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]));

export const confirmedReceipts = (receipts, piId) =>
  receipts.filter((r) => r.piId === piId && r.status === DOC_STATUS.CONFIRMED);

/** Confirmed money received against one proforma invoice. */
export const receivedForPi = (receipts, piId) => sumBy(confirmedReceipts(receipts, piId), (r) => r.amount);

export function paymentStatusOf(total, received) {
  if (received <= 0) return PAYMENT_STATUS.UNPAID;
  return isSettled(received, total) ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PARTIAL;
}

function milestoneStage(pi, received, invoice) {
  if (!pi) return STAGE.PENDING;
  if (pi.status === DOC_STATUS.DRAFT) return STAGE.PI_DRAFT;
  const paid = isSettled(received, pi.total);
  const invoiced = Boolean(invoice && isIssued(invoice));
  if (invoiced) return paid ? STAGE.COMPLETED : STAGE.INVOICED;
  if (paid) return STAGE.PAID;
  return received > 0 ? STAGE.PART_PAID : STAGE.PI_RAISED;
}

/**
 * Everything billing-related about one customer PO: its sales order and, per
 * milestone, the linked proforma, receipts, sales invoice and current stage.
 */
export function buildPoLedger(po, data, today) {
  const salesOrder = data.orders.find((o) => o.poId === po.id && isActive(o)) || null;
  const pis = data.pis.filter((p) => p.poId === po.id && isActive(p));
  const invoices = data.invoices.filter((i) => i.poId === po.id && isActive(i));
  const receipts = data.receipts.filter((r) => r.poId === po.id && r.status === DOC_STATUS.CONFIRMED);

  const milestones = (po.milestones || []).map((m) => {
    const pi = pis.find((p) => p.milestoneId === m.id) || null;
    const piReceipts = pi ? receipts.filter((r) => r.piId === pi.id) : [];
    const received = sumBy(piReceipts, (r) => r.amount);
    const invoice = pi ? invoices.find((i) => i.piId === pi.id) || null : null;
    const stage = milestoneStage(pi, received, invoice);
    const balance = round2(Math.max(m.amount - received, 0));
    const effectiveDue = pi?.dueDate || m.dueDate;
    return {
      ...m,
      stage,
      received,
      balance,
      overdue: stage !== STAGE.COMPLETED && balance > 0 && effectiveDue < today,
      pi: pi ? pick(pi, ['id', 'code', 'status', 'total', 'dueDate']) : null,
      invoice: invoice ? pick(invoice, ['id', 'code', 'status', 'total']) : null,
      receipts: piReceipts.map((r) => pick(r, ['id', 'code', 'amount', 'receiptDate'])),
    };
  });

  const received = sumBy(receipts, (r) => r.amount);
  const invoiced = sumBy(invoices.filter(isIssued), (i) => i.total);

  return {
    salesOrder: salesOrder ? pick(salesOrder, ['id', 'code', 'status']) : null,
    hasBilling: pis.length > 0,
    milestones,
    received,
    invoiced,
    pending: round2(Math.max(po.total - received, 0)),
    billingPercent: po.total > 0 ? Math.min(100, Math.round((invoiced / po.total) * 100)) : 0,
    overdueAmount: sumBy(milestones.filter((m) => m.overdue), (m) => m.balance),
    completed: milestones.length > 0 && milestones.every((m) => m.stage === STAGE.COMPLETED),
  };
}
