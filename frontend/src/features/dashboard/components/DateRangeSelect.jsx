import Icon from '../../../components/ui/Icon';
import { formatDate } from '../../../utils/format';
import { RANGES } from '../constants';

/** Period picker. Shows the resolved date span under the preset name. */
export default function DateRangeSelect({ days, range, onChange }) {
  return (
    <label className="range">
      <Icon name="calendar" size={19} />
      <span className="range__text">
        <select value={days} onChange={(e) => onChange(Number(e.target.value))} aria-label="Period">
          {RANGES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <small>{range ? `${formatDate(range.from)} – ${formatDate(range.to)}` : ' '}</small>
      </span>
      <Icon name="chevronDown" size={16} />
    </label>
  );
}
