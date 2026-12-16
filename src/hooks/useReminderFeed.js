import { useLocation } from 'react-router-dom';
import { reminderApi } from '../services/api/reminderApi';
import { useAsync } from './useAsync';

/** Reminder types that need action now (also drive the bell badge and the pop-up). */
export const URGENT_TYPES = ['overdue', 'due', 'to-invoice'];

/**
 * Invoice reminders, refreshed on every navigation so a new milestone that
 * falls due (or a payment that unlocks the next invoice) shows up right away.
 */
export function useReminderFeed() {
  const { pathname } = useLocation();
  const { data } = useAsync(() => reminderApi.list(), [pathname]);
  const urgent = (data?.items || []).filter((i) => URGENT_TYPES.includes(i.type));
  return { count: urgent.length, urgent, loaded: Boolean(data) };
}
