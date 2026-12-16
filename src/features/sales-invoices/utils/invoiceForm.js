import { addDaysISO, todayISO } from '../../../utils/format';

export const INVOICE_STATUSES = [
  { label: 'Document', options: ['Draft', 'Submitted', 'Sent', 'Cancelled'] },
  { label: 'Payment', options: ['Unpaid', 'Partially Paid', 'Paid'] },
];

export const emptyInvoiceForm = (piId = '') => ({
  customerId: '',
  poId: '',
  piId,
  invoiceDate: todayISO(),
  dueDate: addDaysISO(todayISO(), 15),
  description: '',
  attachment: null,
});

export const invoiceToForm = (inv) => ({
  customerId: inv.customerId,
  poId: inv.poId,
  piId: inv.piId,
  invoiceDate: inv.invoiceDate,
  dueDate: inv.dueDate,
  description: inv.description || '',
  attachment: inv.attachment || null,
});

export function validateInvoiceForm(v) {
  const e = {};
  if (!v.piId) e.piId = 'Select the proforma invoice / milestone';
  if (!v.invoiceDate) e.invoiceDate = 'Invoice date is required';
  if (!v.dueDate) e.dueDate = 'Due date is required';
  else if (v.invoiceDate && v.dueDate < v.invoiceDate) e.dueDate = 'Cannot be before the invoice date';
  return e;
}

export const invoicePayload = ({ customerId, poId, ...rest }, action) => ({ ...rest, action });
