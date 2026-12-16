import { Validator, isValidDate } from '../../common/utils/validation.js';
import { addDays } from '../../common/utils/dates.js';
import { daysBetween } from './dashboard.metrics.js';

export const DEFAULT_RANGE_DAYS = 30;
export const MAX_RANGE_DAYS = 400;

/** ?from=YYYY-MM-DD&to=YYYY-MM-DD — defaults to the last 30 days ending today. */
export function parseDashboardQuery(query = {}) {
  const v = new Validator();
  const today = new Date().toISOString().slice(0, 10);
  const to = query.to || today;
  const from = query.from || addDays(to, -(DEFAULT_RANGE_DAYS - 1));

  v.check(isValidDate(from), 'from', 'Valid start date required');
  v.check(isValidDate(to), 'to', 'Valid end date required');
  v.throwIfInvalid();
  v.check(from <= to, 'from', 'Start date must not be after the end date');
  v.check(daysBetween(from, to) <= MAX_RANGE_DAYS, 'to', `Range cannot exceed ${MAX_RANGE_DAYS} days`);
  v.throwIfInvalid();

  return { from, to, today };
}
