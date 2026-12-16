import { round2 } from '../../common/utils/money.js';
import { toNumber } from '../../common/utils/validation.js';
import { MILESTONE_BASIS, PRICING_MODE } from './po.constants.js';

/** Taxable value of a line: A + B + C (breakup) or Qty × Rate. */
export function lineTaxable(item, pricingMode) {
  if (pricingMode === PRICING_MODE.BREAKUP) {
    return round2(toNumber(item.productCost) + toNumber(item.otcCost) + toNumber(item.supportCost));
  }
  return round2(toNumber(item.quantity) * toNumber(item.unitPrice));
}

export function calculateItem(item, pricingMode = PRICING_MODE.RATE) {
  const taxPercent = toNumber(item.taxPercent);
  const amount = lineTaxable(item, pricingMode);
  const taxAmount = round2((amount * taxPercent) / 100);
  return {
    ...item,
    quantity: toNumber(item.quantity),
    unitPrice: toNumber(item.unitPrice),
    productCost: toNumber(item.productCost),
    otcCost: toNumber(item.otcCost),
    supportCost: toNumber(item.supportCost),
    taxPercent,
    amount,
    taxAmount,
    lineTotal: round2(amount + taxAmount),
  };
}

/**
 * Splits the PO value across billing milestones, by % or by fixed taxable amount.
 * GST follows each milestone's share of the taxable value. The last milestone takes
 * the rounding remainder so the parts always add up exactly to the PO.
 */
export function splitMilestones(milestones, { subtotal, taxTotal, basis = MILESTONE_BASIS.PERCENT }) {
  const taxRate = subtotal > 0 ? taxTotal / subtotal : 0;
  let usedTaxable = 0;
  let usedTax = 0;
  return milestones.map((m, i) => {
    const last = i === milestones.length - 1;
    const wanted = basis === MILESTONE_BASIS.AMOUNT ? toNumber(m.taxableAmount) : (subtotal * toNumber(m.percent)) / 100;
    const taxableAmount = last ? round2(subtotal - usedTaxable) : round2(wanted);
    const taxAmount = last ? round2(taxTotal - usedTax) : round2(taxableAmount * taxRate);
    usedTaxable = round2(usedTaxable + taxableAmount);
    usedTax = round2(usedTax + taxAmount);
    const percent = basis === MILESTONE_BASIS.AMOUNT ? (subtotal > 0 ? round2((taxableAmount / subtotal) * 100) : 0) : toNumber(m.percent);
    return { ...m, percent, taxableAmount, taxAmount, amount: round2(taxableAmount + taxAmount) };
  });
}

/** Pure money maths for a PO: line totals, PO amount, GST, total and milestone split. */
export function calculateTotals({ items, milestones, pricingMode, milestoneBasis }) {
  const lines = items.map((item) => calculateItem(item, pricingMode));
  const subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
  const taxTotal = round2(lines.reduce((s, l) => s + l.taxAmount, 0));
  const total = round2(subtotal + taxTotal);
  return { items: lines, subtotal, taxTotal, total, milestones: splitMilestones(milestones, { subtotal, taxTotal, basis: milestoneBasis }) };
}
