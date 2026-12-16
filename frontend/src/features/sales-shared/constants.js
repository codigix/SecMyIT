/** Routes of the Sales module, in workflow order. */
export const SALES_PATHS = {
  po: '/sales/customer-po',
  so: '/sales/orders',
  pi: '/sales/proforma-invoices',
  payment: '/sales/payments',
  invoice: '/sales/invoices',
  reminders: '/sales/reminders',
};

/** Customer PO → Sales Order → Proforma → Payment → Sales Invoice → Reminder (repeat per milestone). */
export const WORKFLOW_STEPS = [
  { key: 'po', label: 'Customer PO', hint: 'Register PO', icon: 'file', path: SALES_PATHS.po },
  { key: 'so', label: 'Sales Order', hint: 'Link to PO', icon: 'cart', path: SALES_PATHS.so },
  { key: 'pi', label: 'Proforma Invoice', hint: 'Bill milestone', icon: 'receipt', path: SALES_PATHS.pi },
  { key: 'payment', label: 'Payment Received', hint: 'Record receipt', icon: 'wallet', path: SALES_PATHS.payment },
  { key: 'invoice', label: 'Sales Invoice', hint: 'Final invoice', icon: 'tax', path: SALES_PATHS.invoice },
  { key: 'reminders', label: 'Next Milestone', hint: 'Repeat or close', icon: 'bell', path: SALES_PATHS.reminders },
];

/** Badge tone for every status / payment status / milestone stage in the module. */
export const STATUS_TONE = {
  Draft: 'neutral',
  Submitted: 'blue',
  Sent: 'purple',
  Confirmed: 'blue',
  'In Progress': 'orange',
  Completed: 'green',
  Closed: 'green',
  Cancelled: 'coral',
  Unpaid: 'neutral',
  'Partially Paid': 'orange',
  Paid: 'green',
  Pending: 'neutral',
  'PI Draft': 'neutral',
  'PI Raised': 'blue',
  'Part Paid': 'orange',
  Invoiced: 'purple',
  Full: 'green',
  Partial: 'orange',
};

/** Timeline / activity icon per event label. */
export const EVENT_ICON = {
  Draft: 'file',
  Submitted: 'check',
  'Sales Order': 'cart',
  'Proforma Invoice': 'receipt',
  Payment: 'wallet',
  'Sales Invoice': 'tax',
  'In Progress': 'refresh',
  Completed: 'check',
  Cancelled: 'close',
};

export const EVENT_TONE = {
  Draft: 'neutral',
  Submitted: 'blue',
  'Sales Order': 'blue',
  'Proforma Invoice': 'purple',
  Payment: 'green',
  'Sales Invoice': 'orange',
  'In Progress': 'orange',
  Completed: 'green',
  Cancelled: 'coral',
};

export const PAYMENT_MODES = ['Bank', 'UPI', 'Cheque', 'Cash'];

/**
 * Printed in the header of every PDF / print document.
 * Name, contact and website are as published on secmyit.com. The site shows no
 * registered address or GSTIN: fill `address` and `gstin` before issuing real tax invoices.
 */
export const COMPANY = {
  name: 'SecMyIT',
  tagline: 'Information & Cybersecurity Services',
  address: 'Pune, Maharashtra, India',
  gstin: '',
  email: 'biz@secmyit.com',
  phone: '+91 20 66893922',
  website: 'www.secmyit.com',
};
