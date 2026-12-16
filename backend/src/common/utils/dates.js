export const todayISO = () => new Date().toISOString().slice(0, 10);

export function addDays(isoDate, days) {
  const d = new Date(isoDate);
  d.setUTCDate(d.getUTCDate() + Number(days || 0));
  return d.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export const daysUntil = (to, from = todayISO()) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
