import { useMemo, useState } from 'react';
import { useActionRunner } from '../../../hooks/useActionRunner';
import { useAsync } from '../../../hooks/useAsync';
import { serviceCatalogueApi } from '../../../services/api/lookupApi';

/** Loads the catalogue once and filters it locally by category and search text. */
export function useServiceCatalogue() {
  const result = useAsync(() => serviceCatalogueApi.list(), []);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const all = result.data || [];

  const categories = useMemo(() => {
    const counts = new Map();
    all.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1));
    return [...counts].map(([name, count]) => ({ name, count }));
  }, [all]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter((s) => (!category || s.category === category) && (!q || `${s.name} ${s.code} ${s.sac} ${s.billing}`.toLowerCase().includes(q)));
  }, [all, category, search]);

  const recurring = all.filter((s) => s.billing === 'Managed Service (Recurring)' || s.billing === 'Retainer / Advisory').length;

  // Writes: add / edit / delete, then reload the list.
  const { busy, run } = useActionRunner(result.reload);
  const save = (id, values, onFieldErrors) =>
    run(
      () => (id ? serviceCatalogueApi.update(id, values) : serviceCatalogueApi.create(values)),
      id ? `${values.name} updated` : `${values.name} added to the catalogue`,
      onFieldErrors,
    );
  const remove = (service) => run(() => serviceCatalogueApi.remove(service.id), `${service.name} deleted`);

  return { ...result, all, rows, categories, category, setCategory, search, setSearch, recurring, busy, save, remove };
}
