import { clean, isValidDate } from './validation.js';

/** ?search&status&customerId&from&to&page&limit — shared by every document list. */
export function parseListQuery(query = {}) {
  return {
    search: clean(query.search).toLowerCase(),
    status: clean(query.status),
    customerId: clean(query.customerId),
    poId: clean(query.poId),
    from: isValidDate(query.from) ? query.from : '',
    to: isValidDate(query.to) ? query.to : '',
    page: Math.max(parseInt(query.page, 10) || 1, 1),
    limit: parseInt(query.limit, 10) || 0,
  };
}

/**
 * Search / customer / PO / date filters + newest-first sort.
 * Status is applied by the caller because most statuses are derived.
 */
export function filterDocuments(rows, query, { dateField, searchFields }) {
  const { search, customerId, poId, from, to } = query;
  return rows
    .filter((r) => !customerId || r.customerId === customerId)
    .filter((r) => !poId || r.poId === poId || r.id === poId)
    .filter((r) => !from || r[dateField] >= from)
    .filter((r) => !to || r[dateField] <= to)
    .filter((r) => !search || searchFields.some((f) => String(r[f] || '').toLowerCase().includes(search)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function paginate(rows, { page = 1, limit = 0 }, { defaultLimit = 10, maxLimit = 100 } = {}) {
  const size = Math.min(limit || defaultLimit, maxLimit);
  const totalPages = Math.max(Math.ceil(rows.length / size), 1);
  const current = Math.min(page, totalPages);
  return {
    items: rows.slice((current - 1) * size, current * size),
    meta: { page: current, limit: size, total: rows.length, totalPages },
  };
}
