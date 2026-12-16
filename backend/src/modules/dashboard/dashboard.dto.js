import { todayISO } from '../../common/utils/dates.js';
import { Validator, isValidDate } from '../../common/utils/validation.js';

/** ?today=YYYY-MM-DD lets the browser send its local date (IST); defaults to the server date. */
export function parseDashboardQuery(query = {}) {
  const v = new Validator();
  const today = query.today || todayISO();
  v.check(isValidDate(today), 'today', 'Valid date required');
  v.throwIfInvalid();
  return { today };
}
