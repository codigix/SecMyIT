import { daysUntil } from '../../common/utils/dates.js';
import { round2, sumBy } from '../../common/utils/money.js';
import { DUE_SOON_DAYS } from '../sales-workflow/workflow.constants.js';
import { paymentStatusOf } from '../sales-workflow/billing.ledger.js';

/** Stored bill + live payment figures: paid, balance, payment status and due state. */
export function presentPurchaseInvoice(bill, today) {
  const paid = sumBy(bill.payments || [], (p) => p.amount);
  const balance = round2(Math.max(bill.total - paid, 0));
  const daysLeft = daysUntil(bill.dueDate, today);
  return {
    ...bill,
    payments: bill.payments || [],
    paid,
    balance,
    paymentStatus: paymentStatusOf(bill.total, paid),
    daysLeft,
    overdue: balance > 0 && daysLeft < 0,
    dueSoon: balance > 0 && daysLeft >= 0 && daysLeft <= DUE_SOON_DAYS,
    permissions: {
      canEdit: true,
      canPay: balance > 0,
      canDelete: paid === 0,
    },
  };
}
