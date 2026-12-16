import { Validator, clean, isValidDate, toNumber } from '../../common/utils/validation.js';
import { PAYMENT_MODES } from '../sales-workflow/workflow.constants.js';

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;

/** Body for create (POST) and update (PUT) of a purchase invoice (vendor bill). */
export function parsePurchaseInvoiceDto(body = {}) {
  const v = new Validator();
  const dto = {
    vendorName: clean(body.vendorName),
    vendorGstin: clean(body.vendorGstin).toUpperCase(),
    billNo: clean(body.billNo),
    billDate: clean(body.billDate),
    dueDate: clean(body.dueDate),
    category: clean(body.category),
    description: clean(body.description),
    amount: toNumber(body.amount),
    taxPercent: toNumber(body.taxPercent, 18),
    notes: clean(body.notes),
  };

  v.check(dto.vendorName, 'vendorName', 'Vendor / supplier name is required');
  v.check(!dto.vendorGstin || GSTIN_RE.test(dto.vendorGstin), 'vendorGstin', 'Enter a valid 15-character GSTIN');
  v.check(dto.billNo, 'billNo', 'Vendor invoice number is required');
  v.check(isValidDate(dto.billDate), 'billDate', 'Valid invoice date is required');
  v.check(isValidDate(dto.dueDate), 'dueDate', 'Valid payment due date is required');
  if (isValidDate(dto.billDate) && isValidDate(dto.dueDate)) {
    v.check(dto.dueDate >= dto.billDate, 'dueDate', 'Due date cannot be before the invoice date');
  }
  v.check(dto.amount > 0, 'amount', 'Enter the taxable amount');
  v.check(dto.taxPercent >= 0 && dto.taxPercent <= 100, 'taxPercent', 'GST must be 0-100');
  v.throwIfInvalid();
  return dto;
}

/** Body for POST /:id/payments — money paid to the vendor. */
export function parseBillPaymentDto(body = {}) {
  const v = new Validator();
  const dto = {
    paymentDate: clean(body.paymentDate),
    amount: toNumber(body.amount),
    mode: clean(body.mode),
    bankAccountId: clean(body.bankAccountId),
    referenceNo: clean(body.referenceNo),
    remarks: clean(body.remarks),
  };

  v.check(isValidDate(dto.paymentDate), 'paymentDate', 'Valid payment date is required');
  v.check(dto.amount > 0, 'amount', 'Enter the amount paid');
  v.check(PAYMENT_MODES.includes(dto.mode), 'mode', 'Select a payment mode');
  if (dto.mode && dto.mode !== 'Cash') {
    v.check(dto.bankAccountId, 'bankAccountId', 'Select the bank account debited');
    v.check(dto.referenceNo, 'referenceNo', 'Transaction reference is required');
  }
  v.throwIfInvalid();
  return dto;
}
