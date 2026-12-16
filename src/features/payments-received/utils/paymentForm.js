import { todayISO } from '../../../utils/format';

export const RECEIPT_STATUSES = ['Draft', 'Confirmed', 'Cancelled'];

export const emptyPaymentForm = (piId = '') => ({
  customerId: '',
  poId: '',
  piId,
  receiptDate: todayISO(),
  amount: '',
  mode: 'Bank',
  bankAccountId: '',
  referenceNo: '',
  proof: null,
  remarks: '',
});

export const paymentToForm = (r) => ({
  customerId: r.customerId,
  poId: r.poId,
  piId: r.piId,
  receiptDate: r.receiptDate,
  amount: r.amount,
  mode: r.mode,
  bankAccountId: r.bankAccountId || '',
  referenceNo: r.referenceNo || '',
  proof: r.proof || null,
  remarks: r.remarks || '',
});

export function validatePaymentForm(v, maxAmount) {
  const e = {};
  if (!v.piId) e.piId = 'Select a proforma invoice';
  if (!v.receiptDate) e.receiptDate = 'Payment date is required';
  const amount = Number(v.amount);
  if (!(amount > 0)) e.amount = 'Enter the amount received';
  else if (maxAmount !== undefined && amount > maxAmount + 0.005) e.amount = 'More than the remaining amount';
  if (v.mode !== 'Cash') {
    if (!v.bankAccountId) e.bankAccountId = 'Select the bank account';
    if (!v.referenceNo.trim()) e.referenceNo = 'Reference is required';
  }
  return e;
}

/** Only the fields the API accepts. */
export const paymentPayload = ({ customerId, poId, ...rest }, action) => ({ ...rest, amount: Number(rest.amount), action });
