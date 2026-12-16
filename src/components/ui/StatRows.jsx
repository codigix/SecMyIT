import Icon from './Icon';
import './statRows.css';

/** Summary list like "Invoice Status": icon · label · count · amount. */
export default function StatRows({ rows }) {
  return (
    <div className="srows">
      <div className="srows__head">
        <span />
        <span>Count</span>
        <span>Amount</span>
      </div>
      {rows.map((r) => (
        <div key={r.key} className="srows__row">
          <span className="srows__label">
            <i className={`srows__icon srows__icon--${r.tone}`}>
              <Icon name={r.icon} size={17} />
            </i>
            {r.label}
          </span>
          <strong className="num">{r.count}</strong>
          <strong className="num">{r.amount}</strong>
        </div>
      ))}
    </div>
  );
}
