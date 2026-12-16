import { daysUntil, todayISO } from '../../common/utils/dates.js';
import { sumBy } from '../../common/utils/money.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';
import { buildPoLedger } from './billing.ledger.js';
import { DOC_STATUS, DUE_SOON_DAYS, MILESTONE_STAGE as STAGE } from './workflow.constants.js';
import { loadSalesData } from './workflow.data.js';

/**
 * Reminder types (what the user should do next):
 *  order      – PO submitted but its sales order is missing / not confirmed
 *  overdue    – milestone date passed without a PI, or PI payment date passed
 *  due        – PI to be raised within DUE_SOON_DAYS
 *  upcoming   – PI to be raised later
 *  awaiting   – PI raised / invoiced, payment not yet complete
 *  to-invoice – PI fully paid, sales invoice not raised yet
 */
export const REMINDER_TYPES = ['overdue', 'due', 'to-invoice', 'awaiting', 'order', 'upcoming'];

function remindersForPo(po, data, today) {
  const ledger = buildPoLedger(po, data, today);
  const base = {
    poId: po.id,
    poCode: po.code,
    customerPoNumber: po.customerPoNumber,
    customerName: po.customerName,
    engagementName: po.engagementName,
    currency: po.currency,
    salesOrderId: ledger.salesOrder?.id || null,
    soCode: ledger.salesOrder?.code || null,
  };

  if (!ledger.salesOrder || ledger.salesOrder.status === DOC_STATUS.DRAFT) {
    const first = ledger.milestones[0];
    return [{
      ...base,
      key: `${po.id}-order`,
      type: 'order',
      action: ledger.salesOrder ? 'confirm-order' : 'create-order',
      milestone: first ? `${first.name} (${first.percent}%)` : '—',
      amount: po.total,
      dueDate: first?.dueDate || po.poDate,
      daysLeft: daysUntil(first?.dueDate || po.poDate, today),
    }];
  }
  if (ledger.salesOrder.status !== DOC_STATUS.CONFIRMED) return [];

  return ledger.milestones.flatMap((m) => {
    const entry = {
      ...base,
      key: `${po.id}-${m.id}`,
      milestoneId: m.id,
      milestone: `${m.name} (${m.percent}%)`,
      stage: m.stage,
      piId: m.pi?.id || null,
      piCode: m.pi?.code || null,
      invoiceId: m.invoice?.id || null,
    };
    if (m.stage === STAGE.PENDING || m.stage === STAGE.PI_DRAFT) {
      const days = daysUntil(m.dueDate, today);
      const type = days < 0 ? 'overdue' : days <= DUE_SOON_DAYS ? 'due' : 'upcoming';
      return [{ ...entry, type, action: m.pi ? 'submit-pi' : 'raise-pi', amount: m.amount, dueDate: m.dueDate, daysLeft: days }];
    }
    if ([STAGE.PI_RAISED, STAGE.PART_PAID, STAGE.INVOICED].includes(m.stage)) {
      const days = daysUntil(m.pi.dueDate, today);
      return [{ ...entry, type: days < 0 ? 'overdue' : 'awaiting', action: 'record-payment', amount: m.balance, dueDate: m.pi.dueDate, daysLeft: days }];
    }
    if (m.stage === STAGE.PAID) {
      return [{ ...entry, type: 'to-invoice', action: 'create-invoice', amount: m.amount, dueDate: m.pi.dueDate, daysLeft: daysUntil(m.pi.dueDate, today) }];
    }
    return [];
  });
}

export const reminderService = {
  async list() {
    const data = await loadSalesData();
    const today = todayISO();
    const items = data.pos
      .filter((po) => po.status === PO_STATUS.SUBMITTED)
      .flatMap((po) => remindersForPo(po, data, today))
      .sort((a, b) => a.daysLeft - b.daysLeft);

    const summary = Object.fromEntries(
      REMINDER_TYPES.map((type) => {
        const list = items.filter((i) => i.type === type);
        return [type, { count: list.length, amount: sumBy(list, (i) => i.amount) }];
      }),
    );
    return { today, items, summary };
  },
};
