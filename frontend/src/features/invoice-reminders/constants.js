/** Reminder groups, in priority order (type keys come from /invoice-reminders). */
export const REMINDER_TYPES = [
  { key: 'overdue', label: 'Overdue', icon: 'alert', tone: 'coral', hint: 'Billing or payment past due' },
  { key: 'due', label: 'Due Soon', icon: 'clock', tone: 'orange', hint: 'Raise PI within 15 days' },
  { key: 'to-invoice', label: 'Invoice Pending', icon: 'tax', tone: 'purple', hint: 'Paid, sales invoice not raised' },
  { key: 'awaiting', label: 'Awaiting Payment', icon: 'wallet', tone: 'blue', hint: 'PI raised, payment open' },
  { key: 'order', label: 'Sales Order Pending', icon: 'cart', tone: 'neutral', hint: 'PO not yet ordered' },
  { key: 'upcoming', label: 'Upcoming', icon: 'calendar', tone: 'green', hint: 'Later milestones' },
];

export const TYPE_BY_KEY = Object.fromEntries(REMINDER_TYPES.map((t) => [t.key, t]));
