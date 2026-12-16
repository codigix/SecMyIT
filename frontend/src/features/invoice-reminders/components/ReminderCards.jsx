import Icon from '../../../components/ui/Icon';
import { formatCompact } from '../../../utils/format';
import { REMINDER_TYPES } from '../constants';

/** Clickable count cards; clicking one filters the table (click again to clear). */
export default function ReminderCards({ summary, active, onSelect }) {
  return (
    <div className="rem-cards">
      {REMINDER_TYPES.map((t) => {
        const s = summary?.[t.key];
        return (
          <button
            key={t.key}
            type="button"
            className={`rem-card rem-card--${t.key} ${active === t.key ? 'is-active' : ''}`}
            onClick={() => onSelect(active === t.key ? '' : t.key)}
            title={t.hint}
          >
            <span className="rem-card__label"><Icon name={t.icon} size={14} /> {t.label}</span>
            <strong className="num">{s ? s.count : '—'}</strong>
            <small className="num">{s ? formatCompact(s.amount) : t.hint}</small>
          </button>
        );
      })}
    </div>
  );
}
