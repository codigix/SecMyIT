/** Statuses shared by the sales documents. */
export const DOC_STATUS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  SENT: 'Sent',
  CONFIRMED: 'Confirmed',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
};

export const isActive = (doc) => doc.status !== DOC_STATUS.CANCELLED;
/** Submitted or sent to the customer: counts towards billing. */
export const isIssued = (doc) => doc.status === DOC_STATUS.SUBMITTED || doc.status === DOC_STATUS.SENT;

/**
 * One billing milestone moves through:
 * Pending → PI Draft → PI Raised → Part Paid → Paid → Invoiced/Completed
 * "Completed" = proforma issued, fully paid and the sales invoice issued.
 */
export const MILESTONE_STAGE = {
  PENDING: 'Pending',
  PI_DRAFT: 'PI Draft',
  PI_RAISED: 'PI Raised',
  PART_PAID: 'Part Paid',
  PAID: 'Paid',
  INVOICED: 'Invoiced',
  COMPLETED: 'Completed',
};

export const PAYMENT_STATUS = { UNPAID: 'Unpaid', PARTIAL: 'Partially Paid', PAID: 'Paid' };

export const PAYMENT_MODES = ['Bank', 'UPI', 'Cheque', 'Cash'];

/** Milestones due within this many days are flagged "due soon". */
export const DUE_SOON_DAYS = 15;
