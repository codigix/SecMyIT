import Icon from './Icon';
import './activityFeed.css';

/**
 * items: [{ key, icon, tone, title, subtitle, time, onClick? }]
 * tone: blue | green | orange | purple | coral | neutral
 */
export default function ActivityFeed({ items }) {
  return (
    <ul className="feed">
      {items.map((it) => (
        <li key={it.key} className="feed__item">
          <span className={`feed__icon feed__icon--${it.tone}`}>
            <Icon name={it.icon} size={17} />
          </span>
          <button type="button" className="feed__text" onClick={it.onClick}>
            <strong>{it.title}</strong>
            <span>{it.subtitle}</span>
          </button>
          <time>{it.time}</time>
        </li>
      ))}
    </ul>
  );
}
