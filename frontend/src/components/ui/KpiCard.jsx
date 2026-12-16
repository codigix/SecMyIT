import Icon from './Icon';
import './kpi.css';

/**
 * Metric card.  tone: blue | purple | teal | coral | green | orange
 * compact: flat white card with a square icon (list pages); default is the tinted dashboard card.
 * hintTone: up | down | neutral — colours the footer line.
 */
export default function KpiCard({ label, value, hint, icon, tone = 'blue', hintTone = 'neutral', compact = false }) {
  return (
    <div className={`kpi kpi--${tone} ${compact ? 'kpi--compact' : ''}`}>
      <span className="kpi__icon">
        <Icon name={icon} size={compact ? 20 : 22} />
      </span>
      <div className="kpi__body">
        <span className="kpi__label">{label}</span>
        <strong className="kpi__value num">{value}</strong>
        {hint && <span className={`kpi__hint kpi__hint--${hintTone}`}>{hint}</span>}
      </div>
    </div>
  );
}
