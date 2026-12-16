import { useMemo, useState } from 'react';
import { useAsync } from '../../../hooks/useAsync';
import { reminderApi } from '../../../services/api/reminderApi';

/** Reminder feed + client-side type / search filters. */
export function useReminders() {
  const result = useAsync(() => reminderApi.list(), []);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (result.data?.items || [])
      .filter((r) => !type || r.type === type)
      .filter((r) => !q || [r.customerName, r.poCode, r.customerPoNumber, r.milestone, r.soCode, r.piCode].some((f) => f?.toLowerCase().includes(q)));
  }, [result.data, type, search]);

  return { ...result, summary: result.data?.summary, items, type, setType, search, setSearch };
}
