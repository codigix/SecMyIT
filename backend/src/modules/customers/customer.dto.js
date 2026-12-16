import { Validator, clean, isNonEmptyString, toNumber } from '../../common/utils/validation.js';

export const CUSTOMER_STATUS = ['Active', 'Inactive'];

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;
const PIN_RE = /^\d{6}$/;

/** Body for create (POST) and update (PUT) of a customer. */
export function parseCustomerDto(body = {}) {
  const v = new Validator();
  const dto = {
    name: clean(body.name),
    code: clean(body.code).toUpperCase(),
    industry: clean(body.industry),
    contactPerson: clean(body.contactPerson),
    designation: clean(body.designation),
    phone: clean(body.phone),
    email: clean(body.email),
    accountsEmail: clean(body.accountsEmail),
    gstin: clean(body.gstin).toUpperCase(),
    pan: clean(body.pan).toUpperCase(),
    address: clean(body.address),
    city: clean(body.city),
    state: clean(body.state),
    pincode: clean(body.pincode),
    creditDays: toNumber(body.creditDays, 15),
    paymentTerms: clean(body.paymentTerms),
    status: CUSTOMER_STATUS.includes(body.status) ? body.status : 'Active',
    notes: clean(body.notes),
  };

  v.check(isNonEmptyString(dto.name), 'name', 'Customer name is required');
  v.check(/^[A-Z0-9]{2,10}$/.test(dto.code), 'code', 'Short code: 2-10 letters / digits, e.g. PCB');
  v.check(!dto.phone || PHONE_RE.test(dto.phone), 'phone', 'Enter a valid phone number');
  v.check(!dto.email || EMAIL_RE.test(dto.email), 'email', 'Enter a valid email address');
  v.check(!dto.accountsEmail || EMAIL_RE.test(dto.accountsEmail), 'accountsEmail', 'Enter a valid email address');
  v.check(!dto.gstin || GSTIN_RE.test(dto.gstin), 'gstin', 'Enter a valid 15-character GSTIN');
  v.check(!dto.pan || PAN_RE.test(dto.pan), 'pan', 'Enter a valid PAN, e.g. ABCDE1234F');
  if (dto.gstin && dto.pan) v.check(dto.gstin.slice(2, 12) === dto.pan, 'pan', 'PAN does not match the GSTIN');
  v.check(!dto.pincode || PIN_RE.test(dto.pincode), 'pincode', 'PIN code must be 6 digits');
  v.check(Number.isInteger(dto.creditDays) && dto.creditDays >= 0 && dto.creditDays <= 365, 'creditDays', 'Credit days must be 0-365');
  v.throwIfInvalid();
  return dto;
}
