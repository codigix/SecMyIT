import { SALES_PATHS } from '../constants';

/**
 * The next step for a billing milestone, as a link into the right form with
 * everything pre-selected. Returns null when nothing is pending.
 */
export function nextMilestoneAction(po, m, salesOrder = po?.salesOrder) {
  if (!salesOrder || salesOrder.status === 'Draft') return null;
  if (salesOrder.status !== 'Confirmed') return null;
  switch (m.stage) {
    case 'Pending':
      return { label: 'Raise PI', icon: 'receipt', to: `${SALES_PATHS.pi}/new?poId=${po.id}&milestoneId=${m.id}` };
    case 'PI Draft':
      return { label: 'Open PI', icon: 'edit', to: `${SALES_PATHS.pi}/${m.pi.id}` };
    case 'PI Raised':
    case 'Part Paid':
    case 'Invoiced':
      return { label: 'Record Payment', icon: 'wallet', to: `${SALES_PATHS.payment}/new?piId=${m.pi.id}` };
    case 'Paid':
      return { label: 'Create Invoice', icon: 'tax', to: `${SALES_PATHS.invoice}/new?piId=${m.pi.id}` };
    default:
      return null;
  }
}

/** Same for a reminder row coming from /invoice-reminders. */
export function reminderAction(r) {
  switch (r.action) {
    case 'create-order':
      return { label: 'Create SO', icon: 'cart', to: `${SALES_PATHS.so}/new?poId=${r.poId}` };
    case 'confirm-order':
      return { label: 'Confirm SO', icon: 'check', to: `${SALES_PATHS.so}/${r.salesOrderId}` };
    case 'raise-pi':
      return { label: 'Create PI', icon: 'receipt', to: `${SALES_PATHS.pi}/new?poId=${r.poId}&milestoneId=${r.milestoneId}` };
    case 'submit-pi':
      return { label: 'Open PI', icon: 'edit', to: `${SALES_PATHS.pi}/${r.piId}` };
    case 'record-payment':
      return { label: 'Record Payment', icon: 'wallet', to: `${SALES_PATHS.payment}/new?piId=${r.piId}` };
    case 'create-invoice':
      return { label: 'Create Invoice', icon: 'tax', to: `${SALES_PATHS.invoice}/new?piId=${r.piId}` };
    default:
      return null;
  }
}
