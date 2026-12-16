import { AMOUNT_TOLERANCE } from '../constants';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const BREAKUP_KEYS = ['productCost', 'otcCost', 'supportCost'];

/** Taxable value of a line: A + B + C (breakup) or Qty × Rate — same rule as the backend. */
export function lineAmounts(item, pricingMode) {
  const amount =
    pricingMode === 'breakup'
      ? round2(BREAKUP_KEYS.reduce((s, k) => s + num(item[k]), 0))
      : round2(num(item.quantity) * num(item.unitPrice));
  const tax = round2((amount * num(item.taxPercent)) / 100);
  return { amount, tax, total: round2(amount + tax) };
}

/**
 * Milestone taxable value + GST by % or fixed amount. Once the schedule balances, the last
 * milestone absorbs rounding exactly as the backend does. Returns [{ taxable, tax, amount, percent }].
 */
export function splitMilestones(milestones, { subtotal, taxTotal, basis, balanced }) {
  const rate = subtotal > 0 ? taxTotal / subtotal : 0;
  let usedTaxable = 0;
  let usedTax = 0;
  return milestones.map((m, i) => {
    const last = balanced && i === milestones.length - 1;
    const wanted = basis === 'amount' ? num(m.taxableAmount) : (subtotal * num(m.percent)) / 100;
    const taxable = last ? round2(subtotal - usedTaxable) : round2(wanted);
    const tax = last ? round2(taxTotal - usedTax) : round2(taxable * rate);
    usedTaxable = round2(usedTaxable + taxable);
    usedTax = round2(usedTax + tax);
    const percent = basis === 'amount' ? (subtotal > 0 ? round2((taxable / subtotal) * 100) : 0) : num(m.percent);
    return { taxable, tax, amount: round2(taxable + tax), percent };
  });
}

/** Live preview of what the backend will compute on save. */
export function calculateTotals(values) {
  const lines = values.items.map((item) => lineAmounts(item, values.pricingMode));
  const subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
  const taxTotal = round2(lines.reduce((s, l) => s + l.tax, 0));
  const total = round2(subtotal + taxTotal);
  const byAmount = values.milestoneBasis === 'amount';

  const percentSum = round2(values.milestones.reduce((s, m) => s + num(m.percent), 0));
  const amountSum = round2(values.milestones.reduce((s, m) => s + num(m.taxableAmount), 0));
  const allocated = byAmount ? amountSum : round2((subtotal * percentSum) / 100);
  const balanced =
    values.milestones.length > 0 && subtotal > 0 && (byAmount ? Math.abs(amountSum - subtotal) <= AMOUNT_TOLERANCE : percentSum === 100);

  return {
    lines,
    subtotal,
    taxTotal,
    total,
    percentSum,
    allocated,
    unallocated: round2(subtotal - allocated),
    balanced,
    milestoneSplit: splitMilestones(values.milestones, { subtotal, taxTotal, basis: values.milestoneBasis, balanced }),
    /** A / B / C totals across lines (breakup pricing). */
    breakup: Object.fromEntries(BREAKUP_KEYS.map((k) => [k, round2(values.items.reduce((s, i) => s + num(i[k]), 0))])),
  };
}
