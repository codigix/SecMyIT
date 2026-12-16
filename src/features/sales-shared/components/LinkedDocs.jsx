import { Link } from 'react-router-dom';
import Icon from '../../../components/ui/Icon';
import StatusBadge from './StatusBadge';

/** "Document chain" card body. items: [{ icon, label, code, to, status }] (missing code = not created yet). */
export default function LinkedDocs({ items }) {
  return (
    <ul className="chain">
      {items.map((d) => (
        <li key={d.label} className={d.code ? '' : 'is-missing'}>
          <span className="chain__icon"><Icon name={d.icon} size={15} /></span>
          <span className="chain__text">
            <small>{d.label}</small>
            {d.code ? (d.to ? <Link to={d.to}>{d.code}</Link> : <strong>{d.code}</strong>) : <em>Not created yet</em>}
          </span>
          {d.status && <StatusBadge status={d.status} />}
        </li>
      ))}
    </ul>
  );
}
