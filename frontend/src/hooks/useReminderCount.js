import { useLocation } from 'react-router-dom';
import { reminderApi } from '../services/api/reminderApi';
import { useAsync } from './useAsync';

/** Milestones that need action now (overdue + due soon + invoice pending). Refreshes on navigation. */
export function useReminderCount() {
  const { pathname } = useLocation();
  const { data } = useAsync(() => reminderApi.list(), [pathname]);
  const s = data?.summary;
  return s ? s.overdue.count + s.due.count + s['to-invoice'].count : 0;
}
