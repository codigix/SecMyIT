import { addDaysISO, todayISO } from '../../../utils/format';
import { DEFAULT_TERMS, PO_VALIDITY_DAYS } from '../constants';
import { BREAKUP_KEYS } from './poCalculations';

let seq = 0;
const nextKey = (prefix) => `${prefix}-${Date.now()}-${seq++}`;
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const ITEM_FIELDS = ['serviceId', 'category', 'description', 'oem', 'coverage', 'sac', 'quantity', 'unit', 'termYears', 'unitPrice', ...BREAKUP_KEYS, 'taxPercent'];
const HEADER_FIELDS = ['customerId', 'customerPoNumber', 'engagementName', 'engagementType', 'subject', 'references', 'customerContact', 'customerPhone', 'customerEmail', 'poDate', 'receivedDate', 'validityDate', 'startDate', 'deliveryDate', 'currency', 'paymentTermName', 'terms', 'notes'];

export const emptyItem = () => ({
  _key: nextKey('line'),
  serviceId: '',
  category: '',
  description: '',
  oem: '',
  coverage: '',
  sac: '',
  quantity: 1,
  unit: 'Licence',
  termYears: 3,
  unitPrice: '',
  productCost: '',
  otcCost: '',
  supportCost: '',
  taxPercent: 18,
});

/**
 * Catalogue service → line fields (quantity and coverage are kept).
 * Breakup pricing: a product's rate is the licence cost (A); a service's rate × 12 × term is support (C).
 */
export const itemFromService = (service, pricingMode, termYears = 3) => {
  const base = {
    serviceId: service.id,
    category: service.category,
    description: service.name,
    oem: service.oem || '',
    sac: service.sac,
    unit: service.unit,
    unitPrice: service.rate,
    taxPercent: service.taxPercent,
  };
  if (pricingMode !== 'breakup') return base;
  const years = Number(termYears) || 1;
  const isProduct = service.kind === 'product';
  const recurring = !isProduct && service.unit === 'Month' ? service.rate * 12 * years : service.rate;
  return {
    ...base,
    productCost: isProduct ? service.rate : 0,
    otcCost: service.otc || 0,
    supportCost: isProduct ? service.support || 0 : recurring,
  };
};

export const emptyMilestone = (name = '', percent = '', dueDate = '', taxableAmount = '') => ({ _key: nextKey('ms'), name, percent, taxableAmount, dueDate });

const addMonthsISO = (iso, months) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
};

/**
 * Equal instalments of `share` (an amount or a %), e.g. 12 quarterly support payments.
 * The last instalment takes the rounding remainder.
 */
export function instalmentRows({ label, count, everyMonths, firstDue, share }) {
  const each = Math.floor((share / count) * 100) / 100;
  return Array.from({ length: count }, (_, i) => {
    const value = i === count - 1 ? round2(share - each * (count - 1)) : each;
    return { name: `${label} ${i + 1} of ${count}`, value, dueDate: addMonthsISO(firstDue, i * everyMonths) };
  });
}

export const emptyPoForm = () => {
  const poDate = todayISO();
  return {
    customerId: '',
    customerPoNumber: '',
    engagementName: '',
    engagementType: '',
    subject: '',
    references: '',
    customerContact: '',
    customerPhone: '',
    customerEmail: '',
    poDate,
    receivedDate: poDate,
    validityDate: addDaysISO(poDate, PO_VALIDITY_DAYS),
    startDate: poDate,
    deliveryDate: '',
    currency: 'INR',
    pricingMode: 'breakup',
    items: [emptyItem()],
    paymentTermName: '',
    milestoneBasis: 'amount',
    milestones: [],
    terms: DEFAULT_TERMS,
    notes: '',
    attachment: null,
  };
};

export const poToForm = (po) => ({
  ...Object.fromEntries(HEADER_FIELDS.map((f) => [f, po[f] ?? ''])),
  startDate: po.startDate || po.poDate,
  // POs saved before "PO Received Date" existed default to their PO date.
  receivedDate: po.receivedDate || po.poDate,
  pricingMode: po.pricingMode || 'rate',
  milestoneBasis: po.milestoneBasis || 'percent',
  items: po.items.map((i) => ({ _key: i.id, id: i.id, ...Object.fromEntries(ITEM_FIELDS.map((f) => [f, i[f] ?? ''])) })),
  milestones: po.milestones.map((m) => ({ _key: m.id, id: m.id, name: m.name, percent: m.percent, taxableAmount: m.taxableAmount, dueDate: m.dueDate })),
  attachment: po.attachment || null,
});

const strip = (list) => list.map(({ _key, ...rest }) => rest);

/** Strips UI-only keys and adds the workflow action ('draft' | 'submit'). */
export const formToPayload = (values, action) => ({
  ...values,
  items: strip(values.items),
  milestones: strip(values.milestones),
  action,
});

/** Mirrors backend rules so users get instant feedback; the server remains the authority. */
export function validatePoForm(v, totals, action) {
  const e = {};
  const breakup = v.pricingMode === 'breakup';
  if (!v.customerId) e.customerId = 'Select a customer';
  if (!v.customerPoNumber.trim()) e.customerPoNumber = 'Customer PO number is required';
  if (!v.receivedDate) e.receivedDate = 'PO received date is required';
  else if (v.poDate && v.receivedDate < v.poDate) e.receivedDate = 'Cannot be before the PO date';
  else if (v.receivedDate > todayISO()) e.receivedDate = 'Cannot be in the future';
  if (action === 'submit' && !v.attachment) e.attachment = 'Upload the original customer PO to submit';
  if (!v.engagementName.trim()) e.engagementName = 'Engagement / project name is required';
  if (!v.engagementType) e.engagementType = 'Select the engagement type';
  if (!v.poDate) e.poDate = 'PO date is required';
  if (v.customerPhone.trim() && !/^\+?[\d\s\-()]{7,20}$/.test(v.customerPhone.trim())) e.customerPhone = 'Enter a valid phone number';
  if (v.customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.customerEmail.trim())) e.customerEmail = 'Enter a valid email address';
  if (v.validityDate && v.poDate && v.validityDate < v.poDate) e.validityDate = 'Cannot be before the PO date';
  if (!v.startDate) e.startDate = 'Start date is required';
  if (!v.deliveryDate) e.deliveryDate = 'End date is required';
  else if (v.startDate && v.deliveryDate < v.startDate) e.deliveryDate = 'Cannot be before the start date';
  if (!v.paymentTermName.trim()) e.paymentTermName = 'Payment terms are required';
  v.items.forEach((item, i) => {
    const at = (f) => `items.${i}.${f}`;
    if (!item.description.trim()) e[at('description')] = 'Required';
    if (item.sac && !/^\d{6}$/.test(item.sac)) e[at('sac')] = '6 digits';
    if (breakup) {
      BREAKUP_KEYS.forEach((k) => {
        if (Number(item[k]) < 0) e[at(k)] = '≥ 0';
      });
    } else {
      if (!(Number(item.quantity) > 0)) e[at('quantity')] = '> 0';
      if (item.unitPrice === '' || Number(item.unitPrice) < 0) e[at('unitPrice')] = 'Required';
    }
  });
  if (v.items.length && !(totals.subtotal > 0)) e.items = 'The PO value must be greater than 0';
  if (!v.milestones.length) e.milestones = 'Add at least one billing milestone';
  v.milestones.forEach((m, i) => {
    if (!m.name.trim()) e[`milestones.${i}.name`] = 'Required';
    if (v.milestoneBasis === 'amount' ? !(Number(m.taxableAmount) > 0) : !(Number(m.percent) > 0)) {
      e[`milestones.${i}.${v.milestoneBasis === 'amount' ? 'taxableAmount' : 'percent'}`] = 'Required';
    }
    if (!m.dueDate) e[`milestones.${i}.dueDate`] = 'Required';
  });
  if (v.milestones.length && !totals.balanced) {
    e.milestones =
      v.milestoneBasis === 'amount'
        ? `Milestone amounts must add up to the PO value before GST (${totals.unallocated > 0 ? 'short' : 'over'} by ${Math.abs(totals.unallocated)})`
        : `Percentages must add up to 100% (now ${totals.percentSum}%)`;
  }
  return e;
}

const ENGAGEMENT_FIELDS = ['engagementName', 'engagementType', 'startDate', 'deliveryDate', 'validityDate', 'paymentTermName', 'customerContact'];

/** Which form section holds a field, so a failed save scrolls to the problem. */
export function sectionOfField(field) {
  if (field.startsWith('milestones')) return 'milestones';
  if (field.startsWith('items')) return 'items';
  if (field === 'terms') return 'terms';
  if (ENGAGEMENT_FIELDS.includes(field)) return 'engagement';
  return 'letter';
}
