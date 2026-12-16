import { addDaysISO, todayISO } from '../../../utils/format';

export const PI_STATUSES = [
  { label: 'Document', options: ['Draft', 'Submitted', 'Sent', 'Cancelled'] },
  { label: 'Payment', options: ['Unpaid', 'Partially Paid', 'Paid'] },
];

export const DEFAULT_PI_TERMS = 'Payment by NEFT/RTGS to the account below. Quote the PI number in the transfer remarks.';

export const emptyPiForm = (poId = '', milestoneId = '') => ({
  poId,
  milestoneId,
  piDate: todayISO(),
  dueDate: addDaysISO(todayISO(), 15),
  terms: DEFAULT_PI_TERMS,
  notes: '',
});

export const piToForm = (pi) => ({
  poId: pi.poId,
  milestoneId: pi.milestoneId,
  piDate: pi.piDate,
  dueDate: pi.dueDate,
  terms: pi.terms || '',
  notes: pi.notes || '',
});

export function validatePiForm(v) {
  const e = {};
  if (!v.poId) e.poId = 'Select a customer PO';
  if (!v.milestoneId) e.milestoneId = 'Select a pending milestone';
  if (!v.piDate) e.piDate = 'PI date is required';
  if (!v.dueDate) e.dueDate = 'Payment due date is required';
  else if (v.piDate && v.dueDate < v.piDate) e.dueDate = 'Cannot be before the PI date';
  return e;
}

/** POs that can be billed now: confirmed sales order + at least one pending milestone. */
export const billablePos = (pos) =>
  pos.filter((po) => po.salesOrder?.status === 'Confirmed' && po.milestones.some((m) => m.stage === 'Pending'));
