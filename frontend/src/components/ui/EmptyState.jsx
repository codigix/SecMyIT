import Icon from './Icon';
import './empty.css';

export default function EmptyState({ icon = 'inbox', title, message, action }) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name={icon} size={26} />
      </div>
      <h4>{title}</h4>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
