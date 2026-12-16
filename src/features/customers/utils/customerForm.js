export const INDUSTRIES = [
  'Banking & Financial Services',
  'Banking & Financial Services (Co-operative Bank)',
  'Insurance',
  'IT / SaaS',
  'Healthcare',
  'Pharmaceutical',
  'Manufacturing & Automotive',
  'Telecom',
  'Retail & E-commerce',
  'Education',
  'Government / PSU',
  'Logistics',
];

export const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Jammu & Kashmir', 'Chandigarh', 'Puducherry',
];

/** GSTIN state code → state, used to fill State and PAN from the GSTIN. */
export const GST_STATE = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand',
  '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '27': 'Maharashtra', '29': 'Karnataka',
  '30': 'Goa', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '36': 'Telangana', '37': 'Andhra Pradesh',
};

const FIELDS = ['name', 'code', 'industry', 'contactPerson', 'designation', 'phone', 'email', 'accountsEmail', 'gstin', 'pan', 'address', 'city', 'state', 'pincode', 'creditDays', 'paymentTerms', 'status', 'notes'];

export const emptyCustomer = () => ({ ...Object.fromEntries(FIELDS.map((f) => [f, ''])), creditDays: 15, status: 'Active' });

export const customerToForm = (c) => ({
  ...emptyCustomer(),
  ...Object.fromEntries(FIELDS.map((f) => [f, c[f] ?? ''])),
  creditDays: c.creditDays ?? 15,
  status: c.status || 'Active',
});

/** Suggested short code from the name: initials, e.g. "Prerana Co-op Bank Ltd" → PCBL. */
export const suggestCode = (name) =>
  name
    .split(/[\s\-&]+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w) && !['of', 'and', 'the'].includes(w.toLowerCase()))
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 6);

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomer(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Customer name is required';
  if (!/^[A-Z0-9]{2,10}$/.test(v.code.trim().toUpperCase())) e.code = 'Short code: 2-10 letters / digits, e.g. PCB';
  if (v.phone && !/^\+?[\d\s\-()]{7,20}$/.test(v.phone)) e.phone = 'Enter a valid phone number';
  if (v.email && !EMAIL_RE.test(v.email)) e.email = 'Enter a valid email address';
  if (v.accountsEmail && !EMAIL_RE.test(v.accountsEmail)) e.accountsEmail = 'Enter a valid email address';
  if (v.gstin && !GSTIN_RE.test(v.gstin.toUpperCase())) e.gstin = 'Enter a valid 15-character GSTIN';
  if (v.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.pan.toUpperCase())) e.pan = 'Enter a valid PAN, e.g. ABCDE1234F';
  if (v.pincode && !/^\d{6}$/.test(v.pincode)) e.pincode = 'PIN code must be 6 digits';
  const days = Number(v.creditDays);
  if (!Number.isInteger(days) || days < 0 || days > 365) e.creditDays = 'Credit days must be 0-365';
  return e;
}

export const toPayload = (v) => ({ ...v, code: v.code.trim().toUpperCase(), gstin: v.gstin.trim().toUpperCase(), pan: v.pan.trim().toUpperCase(), creditDays: Number(v.creditDays) });
