export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/** Sum of pick(x) over a list, rounded to paise. */
export const sumBy = (list, pick) => round2(list.reduce((s, x) => s + (Number(pick(x)) || 0), 0));

/** Treat sub-paisa differences as settled. */
export const isSettled = (paid, total) => paid >= total - 0.005;

/** Amount as text for timeline notes, e.g. "₹1,48,000". */
export const formatAmount = (value, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value) || 0);
