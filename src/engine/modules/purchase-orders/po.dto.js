import { randomUUID } from '../../common/utils/id.js';
import { parseAttachment } from '../../common/utils/attachment.js';
import { addDays, todayISO } from '../../common/utils/dates.js';
import { round2 } from '../../common/utils/money.js';
import { Validator, clean, isNonEmptyString, isValidDate, pickAction, toNumber } from '../../common/utils/validation.js';
import { lineTaxable } from './po.calculations.js';
import { AMOUNT_TOLERANCE, CURRENCIES, MAX_MILESTONES, MILESTONE_BASIS, PRICING_MODE } from './po.constants.js';

/** Digits with optional +, spaces, dashes, brackets; 7–15 digits in total. */
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const pickEnum =(value, enumObj, fallback) => (Object.values(enumObj).includes(value) ? value : fallback);

function normalizeItems(rawItems, pricingMode, v) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    v.fail('items', 'Add at least one line item');
    return [];
  }
  const breakup = pricingMode === PRICING_MODE.BREAKUP;
  return rawItems.map((raw, i) => {
    const item = {
      id: raw.id || randomUUID(),
      serviceId: clean(raw.serviceId),
      category: clean(raw.category),
      description: clean(raw.description),
      oem: clean(raw.oem),
      coverage: clean(raw.coverage),
      sac: clean(raw.sac),
      quantity: toNumber(raw.quantity),
      unit: clean(raw.unit) || (breakup ? 'Licence' : 'Project'),
      termYears: toNumber(raw.termYears),
      unitPrice: toNumber(raw.unitPrice),
      productCost: toNumber(raw.productCost),
      otcCost: toNumber(raw.otcCost),
      supportCost: toNumber(raw.supportCost),
      taxPercent: toNumber(raw.taxPercent),
    };
    const at = (f) => `items.${i}.${f}`;
    v.check(item.description, at('description'), 'Item / service is required');
    v.check(!item.sac || /^\d{6}$/.test(item.sac), at('sac'), 'SAC must be 6 digits');
    v.check(item.termYears >= 0 && item.termYears <= 10, at('termYears'), '0-10 years');
    v.check(item.taxPercent >= 0 && item.taxPercent <= 100, at('taxPercent'), 'Tax must be 0-100');
    if (breakup) {
      v.check(item.quantity >= 0, at('quantity'), 'Cannot be negative');
      ['productCost', 'otcCost', 'supportCost'].forEach((f) => v.check(item[f] >= 0, at(f), 'Cannot be negative'));
    } else {
      v.check(item.quantity > 0, at('quantity'), 'Quantity must be greater than 0');
      v.check(item.unitPrice >= 0, at('unitPrice'), 'Price cannot be negative');
    }
    return item;
  });
}

function normalizeMilestones(raw, { basis, subtotal }, v) {
  if (!Array.isArray(raw) || raw.length === 0) {
    v.fail('milestones', 'Add at least one billing milestone');
    return [];
  }
  v.check(raw.length <= MAX_MILESTONES, 'milestones', `Use at most ${MAX_MILESTONES} milestones`);
  const byAmount = basis === MILESTONE_BASIS.AMOUNT;
  const list = raw.map((m, i) => {
    const ms = { id: clean(m.id) || randomUUID(), name: clean(m.name), percent: toNumber(m.percent), taxableAmount: toNumber(m.taxableAmount), dueDate: clean(m.dueDate) };
    v.check(ms.name, `milestones.${i}.name`, 'Name is required');
    if (byAmount) v.check(ms.taxableAmount > 0, `milestones.${i}.taxableAmount`, 'Enter an amount');
    else v.check(ms.percent > 0 && ms.percent <= 100, `milestones.${i}.percent`, 'Enter 1-100');
    v.check(isValidDate(ms.dueDate), `milestones.${i}.dueDate`, 'Select a due date');
    return ms;
  });
  if (byAmount) {
    const sum = round2(list.reduce((s, m) => s + m.taxableAmount, 0));
    v.check(Math.abs(sum - subtotal) <= AMOUNT_TOLERANCE, 'milestones', `Milestone amounts must add up to the PO value ${subtotal} before GST (currently ${sum})`);
  } else {
    const sum = round2(list.reduce((s, m) => s + m.percent, 0));
    v.check(sum === 100, 'milestones', `Milestone percentages must add up to 100% (currently ${sum}%)`);
  }
  return list;
}

/** Validates + normalizes the body used for both create (POST) and update (PUT). */
export function parsePurchaseOrderDto(body = {}) {
  const v = new Validator();
  const pricingMode = pickEnum(body.pricingMode, PRICING_MODE, PRICING_MODE.RATE);
  const milestoneBasis = pickEnum(body.milestoneBasis, MILESTONE_BASIS, MILESTONE_BASIS.PERCENT);
  const items = normalizeItems(body.items, pricingMode, v);
  const subtotal = round2(items.reduce((s, item) => s + lineTaxable(item, pricingMode), 0));

  const dto = {
    customerId: clean(body.customerId),
    customerPoNumber: clean(body.customerPoNumber),
    engagementName: clean(body.engagementName),
    engagementType: clean(body.engagementType),
    subject: clean(body.subject),
    references: clean(body.references),
    customerContact: clean(body.customerContact),
    customerPhone: clean(body.customerPhone),
    customerEmail: clean(body.customerEmail),
    poDate: clean(body.poDate),
    receivedDate: clean(body.receivedDate),
    validityDate: clean(body.validityDate),
    startDate: clean(body.startDate),
    deliveryDate: clean(body.deliveryDate),
    currency: clean(body.currency) || 'INR',
    pricingMode,
    items,
    paymentTermName: clean(body.paymentTermName),
    milestoneBasis,
    milestones: normalizeMilestones(body.milestones, { basis: milestoneBasis, subtotal }, v),
    terms: clean(body.terms),
    notes: clean(body.notes),
    attachment: parseAttachment(body.attachment, v),
    // 'draft' keeps it editable; 'submit' makes it ready for a sales order.
    action: pickAction(body.action, ['draft', 'submit']),
  };

  v.check(dto.customerId, 'customerId', 'Select a customer');
  v.check(isNonEmptyString(dto.engagementName), 'engagementName', 'Engagement / project name is required');
  // Pick from ENGAGEMENT_TYPES or type your own.
  v.check(isNonEmptyString(dto.engagementType), 'engagementType', 'Select or type the engagement type');
  v.check(isValidDate(dto.poDate), 'poDate', 'Valid PO date is required');
  v.check(isNonEmptyString(dto.customerPoNumber), 'customerPoNumber', 'Customer PO number is required');
  v.check(isValidDate(dto.receivedDate), 'receivedDate', 'Valid PO received date is required');
  if (isValidDate(dto.receivedDate)) {
    if (isValidDate(dto.poDate)) v.check(dto.receivedDate >= dto.poDate, 'receivedDate', 'Received date cannot be before the PO date');
    // +1 day: the browser's local "today" (e.g. IST) can be ahead of the server's UTC date.
    v.check(dto.receivedDate <= addDays(todayISO(), 1), 'receivedDate', 'Received date cannot be in the future');
  }
  // Drafts may wait for the PDF; submitting a PO needs the original customer PO.
  v.check(dto.action !== 'submit' || Boolean(dto.attachment), 'attachment', 'Upload the original customer PO to submit');
  v.check(!dto.customerPhone || PHONE_RE.test(dto.customerPhone), 'customerPhone', 'Enter a valid phone number');
  v.check(!dto.customerEmail || EMAIL_RE.test(dto.customerEmail), 'customerEmail', 'Enter a valid email address');
  v.check(!dto.validityDate || isValidDate(dto.validityDate), 'validityDate', 'Enter a valid date');
  v.check(isValidDate(dto.startDate), 'startDate', 'Valid start date is required');
  v.check(isValidDate(dto.deliveryDate), 'deliveryDate', 'Valid end date is required');
  if (isValidDate(dto.poDate) && isValidDate(dto.validityDate)) {
    v.check(dto.validityDate >= dto.poDate, 'validityDate', 'Validity cannot be before the PO date');
  }
  if (isValidDate(dto.startDate) && isValidDate(dto.deliveryDate)) {
    v.check(dto.deliveryDate >= dto.startDate, 'deliveryDate', 'End date cannot be before the start date');
  }
  v.check(items.length === 0 || subtotal > 0, 'items', 'The PO value must be greater than 0');
  v.check(CURRENCIES.includes(dto.currency), 'currency', 'Unsupported currency');
  v.check(isNonEmptyString(dto.paymentTermName), 'paymentTermName', 'Payment terms are required');

  v.throwIfInvalid();
  return dto;
}
