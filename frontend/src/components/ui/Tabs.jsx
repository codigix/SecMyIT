import './tabs.css';

/**
 * tabs: [{ key, label, count?, tone? }]
 * variant: pill (filter chips, tone-coloured dot) | line (section tabs)
 */
export default function Tabs({ tabs, value, onChange, variant = 'line' }) {
  return (
    <div className={`tabs tabs--${variant}`} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={value === t.key}
          className={`tabs__tab ${value === t.key ? 'is-active' : ''} ${t.tone ? `tone-${t.tone}` : ''}`}
          onClick={() => onChange(t.key)}
        >
          {t.tone && <i className="tabs__dot" />}
          {t.label}
          {t.count !== undefined && <span className="tabs__count num">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
