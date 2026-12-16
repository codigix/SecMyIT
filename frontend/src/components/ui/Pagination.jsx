import Button from './Button';
import Combobox from './Combobox';
import './pagination.css';

/** 1 … 4 5 [6] 7 8 … 13 */
function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1]);
  const pages = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return pages.flatMap((p, i) => (i > 0 && p - pages[i - 1] > 1 ? ['…', p] : [p]));
}

/** meta: { page, limit, total, totalPages }. Pass onLimit to show the per-page selector. */
export default function Pagination({ meta, onPage, onLimit, limits = [10, 20, 50] }) {
  if (!meta || meta.total === 0) return null;
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="pagination">
      <span className="muted">
        Showing {from} – {to} of <b>{meta.total}</b> entries
      </span>

      <div className="pagination__pages">
        <Button size="sm" iconOnly icon="chevronLeft" aria-label="Previous page" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} />
        {pageList(meta.page, meta.totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="pagination__gap">…</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`pagination__num ${p === meta.page ? 'is-active' : ''}`}
              aria-current={p === meta.page ? 'page' : undefined}
              onClick={() => onPage(p)}
            >
              {p}
            </button>
          ),
        )}
        <Button size="sm" iconOnly icon="chevronRight" aria-label="Next page" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)} />
      </div>

      {onLimit ? (
        <div className="pagination__limit">
          <Combobox
            value={meta.limit}
            onChange={(e) => onLimit(Number(e.target.value))}
            minListWidth={130}
            options={limits.map((l) => ({ value: l, label: `${l} / page` }))}
            aria-label="Rows per page"
          />
        </div>
      ) : (
        <span />
      )}
    </div>
  );
}
