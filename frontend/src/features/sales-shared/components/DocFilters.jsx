import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';

/**
 * Search · Status · Date range · Refresh. Filters apply live.
 * statuses: string[] or [{ label, options: string[] }] for grouped options.
 */
export default function DocFilters({ list, statuses, searchPlaceholder = 'Search…', dateLabel = 'Date Range' }) {
  const { filters, hasFilters, patchFilter, resetFilters, reload } = list;
  const groups = typeof statuses[0] === 'string' ? [{ label: '', options: statuses }] : statuses;

  return (
    <div className="filterbar">
      <div className="filterbar__search">
        <SearchInput value={filters.search} onChange={(v) => patchFilter('search', v)} placeholder={searchPlaceholder} />
      </div>

      <label className="filterbar__field">
        <span>Status</span>
        <select className="control" value={filters.status} onChange={(e) => patchFilter('status', e.target.value)}>
          <option value="">All Status</option>
          {groups.map((g) =>
            g.label ? (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((s) => <option key={s}>{s}</option>)}
              </optgroup>
            ) : (
              g.options.map((s) => <option key={s}>{s}</option>)
            ),
          )}
        </select>
      </label>

      <div className="filterbar__field">
        <span>{dateLabel}</span>
        <div className="filterbar__dates">
          <input className="control" type="date" aria-label="From date" value={filters.from} max={filters.to || undefined} onChange={(e) => patchFilter('from', e.target.value)} />
          <i>–</i>
          <input className="control" type="date" aria-label="To date" value={filters.to} min={filters.from || undefined} onChange={(e) => patchFilter('to', e.target.value)} />
        </div>
      </div>

      <div className="filterbar__buttons">
        {hasFilters && <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>Clear</Button>}
        <Button iconOnly icon="refresh" title="Refresh" aria-label="Refresh" onClick={reload} />
      </div>
    </div>
  );
}
