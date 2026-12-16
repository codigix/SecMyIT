import { addDaysISO, todayISO } from '../../../utils/format';

export const greeting = (date = new Date()) => {
  const h = date.getHours();
  return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
};

/** Query params for "the last N days, ending today". */
export const rangeForDays = (days) => {
  const to = todayISO();
  return { from: addDaysISO(to, -(days - 1)), to };
};

/**
 * Footer line for a KPI card, e.g. "↑ +12.8% vs last period".
 * goodWhenUp=false for metrics where an increase is bad (outstanding, overdue).
 */
export function changeHint(change, goodWhenUp = true) {
  if (change === null || change === undefined) return { text: 'No previous data', tone: 'neutral' };
  if (change === 0) return { text: 'No change vs last period', tone: 'neutral' };
  const up = change > 0;
  const good = up === goodWhenUp;
  return {
    text: `${up ? '↑ +' : '↓ '}${change}% vs last period`,
    tone: good ? 'up' : 'down',
  };
}
