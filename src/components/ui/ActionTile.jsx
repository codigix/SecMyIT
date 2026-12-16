import Icon from './Icon';
import './actionTile.css';

/** tone: blue | purple | teal | orange. Square quick-action button. */
export default function ActionTile({ icon, label, tone = 'blue', onClick, disabled }) {
  return (
    <button type="button" className={`atile atile--${tone}`} onClick={onClick} disabled={disabled}>
      <Icon name={icon} size={26} />
      <span>{label}</span>
    </button>
  );
}
