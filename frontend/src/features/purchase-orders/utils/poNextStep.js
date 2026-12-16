import { SALES_PATHS } from '../../sales-shared/constants';
import { nextMilestoneAction } from '../../sales-shared/utils/milestoneActions';

/** Banner content for the PO detail page. `onSubmit` submits a draft in place. */
export function poNextStep(po, onSubmit) {
  switch (po.status) {
    case 'Draft':
      return { tone: 'orange', icon: 'file', text: 'This PO is a draft. Submit it to start the sales workflow.', action: { label: 'Submit PO', icon: 'check', onClick: onSubmit } };
    case 'Submitted':
      return { tone: 'blue', icon: 'cart', text: 'PO submitted. Next step: create the Sales Order linked to this PO.', action: { label: 'Create Sales Order', icon: 'cart', to: `${SALES_PATHS.so}/new?poId=${po.id}` } };
    case 'Completed':
      return { tone: 'green', icon: 'check', text: 'All billing milestones are invoiced and paid. The sales order is closed.' };
    case 'Cancelled':
      return null;
    default: {
      if (po.salesOrder?.status === 'Draft') {
        return { tone: 'orange', icon: 'cart', text: `${po.salesOrder.code} is still a draft. Confirm it to start billing.`, action: { label: 'Open Sales Order', icon: 'arrowRight', to: `${SALES_PATHS.so}/${po.salesOrder.id}` } };
      }
      const m = po.milestones.find((x) => nextMilestoneAction(po, x));
      if (!m) return null;
      const action = nextMilestoneAction(po, m);
      return {
        tone: m.overdue ? 'orange' : 'blue',
        icon: action.icon,
        text: `Next: ${m.name} (${m.percent}%) — ${m.stage}${m.overdue ? ' · overdue' : ''}.`,
        action,
      };
    }
  }
}
