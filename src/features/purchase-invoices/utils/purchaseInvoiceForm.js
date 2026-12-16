import { addDaysISO, todayISO } from '../../../utils/format';

export const BILL_CATEGORIES = [
  'Software Licences & Subscriptions',
  'Hardware & Appliances',
  'Cloud & Hosting',
  'Subcontractor / Consultant',
  'Office Rent & Utilities',
  'Telecom & Internet',
  'Professional Fees',
  'Travel & Conveyance',
  'Other Expenses',
];

export const PAYMENT_MODES = ['Bank', 'UPI', 'Cheque', 'Cash'];

export const emptyBill = () => {
  const today = todayISO();
  return { vendorName: '', vendorGstin: '', billNo: '', billDate: today, dueDate: addDaysISO(today, 30), category: '', description: '', amount: '', taxPercent: 18, notes: '' };
};

export const billToForm = (b) => ({
  vendorName: b.vendorName,
  vendorGstin: b.vendorGstin || '',
  billNo: b.billNo,
  billDate: b.billDate,
  dueDate: b.dueDate,
  category: b.category || '',
  description: b.description || '',
  amount: b.amount,
  taxPercent: b.taxPercent,
  notes: b.notes || '',
});

export const billTotals = (v) => {
  const amount = Number(v.amount) || 0;
  const tax = Math.round(amount * (Number(v.taxPercent) || 0)) / 100;
  return { amount, tax, total: amount + tax };
};

export function validateBill(v) {
  const e = {};
  if (!v.vendorName.trim()) e.vendorName = 'Vendor / supplier name is required';
  if (v.vendorGstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(v.vendorGstin.toUpperCase())) e.vendorGstin = 'Enter a valid 15-character GSTIN';
  if (!v.billNo.trim()) e.billNo = 'Vendor invoice number is required';
  if (!v.billDate) e.billDate = 'Invoice date is required';
  if (!v.dueDate) e.dueDate = 'Due date is required';
  else if (v.billDate && v.dueDate < v.billDate) e.dueDate = 'Due date cannot be before the invoice date';
  if (!(Number(v.amount) > 0)) e.amount = 'Enter the taxable amount';
  return e;
}

export const emptyPayment = (bill) => ({ paymentDate: todayISO(), amount: bill.balance, mode: 'Bank', bankAccountId: '', referenceNo: '', remarks: '' });

export function validatePayment(v, bill) {
  const e = {};
  if (!v.paymentDate) e.paymentDate = 'Payment date is required';
  else if (v.paymentDate < bill.billDate) e.paymentDate = 'Cannot be before the invoice date';
  const amount = Number(v.amount);
  if (!(amount > 0)) e.amount = 'Enter the amount paid';
  else if (amount > bill.balance + 0.005) e.amount = 'Cannot exceed the balance due';
  if (!v.mode) e.mode = 'Select a payment mode';
  if (v.mode && v.mode !== 'Cash') {
    if (!v.bankAccountId) e.bankAccountId = 'Select the bank account debited';
    if (!v.referenceNo.trim()) e.referenceNo = 'Transaction reference is required';
  }
  return e;
}
