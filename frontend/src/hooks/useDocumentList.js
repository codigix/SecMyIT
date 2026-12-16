import { useEffect, useState } from 'react';
import { useAsync } from './useAsync';
import { useDebounce } from './useDebounce';

const INITIAL_FILTERS = { search: '', status: '', from: '', to: '' };

/**
 * List state for any document page: filters (search debounced), page, page size,
 * and the server's summary figures (meta.summary) for the KPI cards.
 */
export function useDocumentList(api, { pageSize = 10 } = {}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(pageSize);
  const search = useDebounce(filters.search);
  const { status, from, to } = filters;

  useEffect(() => setPage(1), [search, status, from, to, limit]);

  const list = useAsync(() => api.list({ search, status, from, to, page, limit }), [search, status, from, to, page, limit]);

  return {
    rows: list.data || [],
    meta: list.meta,
    summary: list.meta?.summary,
    loading: list.loading,
    error: list.error,
    filters,
    hasFilters: Object.values(filters).some(Boolean),
    patchFilter: (name, value) => setFilters((f) => ({ ...f, [name]: value })),
    resetFilters: () => setFilters(INITIAL_FILTERS),
    setPage,
    setLimit,
    reload: list.reload,
  };
}
