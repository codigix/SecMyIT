import { useMemo, useState } from 'react';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useAsync } from '../../../hooks/useAsync';
import { customerApi } from '../../../services/api/lookupApi';

const sum = (list, pick) => list.reduce((s, x) => s + (Number(pick(x)) || 0), 0);

/** Customer master: loads once, filters locally by status and search text. */
export function useCustomers() {
  const result = useAsync(() => customerApi.list(), []);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const all = result.data || [];

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (c) =>
        (!status || c.status === status) &&
        (!q || `${c.name} ${c.code} ${c.city} ${c.state} ${c.gstin} ${c.contactPerson} ${c.email} ${c.phone} ${c.industry}`.toLowerCase().includes(q)),
    );
  }, [all, status, search]);

  const totals = useMemo(
    () => ({
      active: all.filter((c) => c.status !== 'Inactive').length,
      withPo: all.filter((c) => c.business?.poCount > 0).length,
      outstanding: sum(all, (c) => c.business?.outstanding),
      overdue: sum(all, (c) => c.business?.overdue),
    }),
    [all],
  );

  const industries = useMemo(() => [...new Set(all.map((c) => c.industry).filter(Boolean))], [all]);

  const { busy, run } = useActionRunner(result.reload);
  const save = (id, values, onFieldErrors) =>
    run(() => (id ? customerApi.update(id, values) : customerApi.create(values)), id ? `${values.name} updated` : `${values.name} added`, onFieldErrors);
  const remove = (c) => run(() => customerApi.remove(c.id), `${c.name} deleted`);
  const setActive = (c, active) => {
    const { business, id, createdAt, updatedAt, ...rest } = c;
    return run(() => customerApi.update(id, { ...rest, status: active ? 'Active' : 'Inactive' }), `${c.name} marked ${active ? 'Active' : 'Inactive'}`);
  };

  return { ...result, all, rows, totals, industries, status, setStatus, search, setSearch, busy, save, remove, setActive };
}
