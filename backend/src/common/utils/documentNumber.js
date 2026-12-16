import { pad } from './validation.js';

/** PREFIX-YYYY-0001, continuing from the highest number already used. */
export function nextDocNumber(records, prefix, date = new Date()) {
  const max = records
    .map((r) => Number(String(r.code || '').split('-').pop()))
    .filter((n) => Number.isFinite(n))
    .reduce((m, n) => Math.max(m, n), 0);
  return `${prefix}-${date.getFullYear()}-${pad(max + 1)}`;
}
