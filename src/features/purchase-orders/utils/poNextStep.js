import { nextMilestoneAction } from '../../sales-shared/utils/milestoneActions';

/** Banner content for the PO detail page. `onSubmit` submits a draft in place. */
export function poNextStep(po, onSubmit) {
  switch (po.status) {
    case 'Draft':
      return { tone: 'orange', icon: 'file', text: 'This PO is a draft. Upload the original PO and submit it to start billing.', action: { label: 'Submit PO', icon: 'check', onClick: onSubmit } };
    case 'Completed':
      return { tone: 'green', icon: 'check', text: 'All billing milestones are invoiced and paid.' };
    case 'Cancelled':
      return null;
    default: {
      // Submitted / In Progress: the next milestone to bill, pay or invoice.
      const m = po.milestones.find((x) => nextMilestoneAction(po, x));
      if (!m) return null;
      const action = nextMilestoneAction(po, m);
      const first = po.status === 'Submitted' && m.stage === 'Pending';
      return {
        tone: m.overdue ? 'orange' : 'blue',
        icon: action.icon,
        text: first
          ? `PO registered. Next step: create the first Proforma Invoice — ${m.name} (${m.percent}%).`
          : `Next: ${m.name} (${m.percent}%) — ${m.stage}${m.overdue ? ' · overdue' : ''}.`,
        action: first ? { ...action, label: 'Create Proforma Invoice' } : action,
      };
    }
  }
}
