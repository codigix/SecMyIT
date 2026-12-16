import './badge.css';

/** tone: green | orange | purple | coral | neutral */
export default function Badge({ tone = 'neutral', dot = true, children }) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <i className="badge__dot" />}
      {children}
    </span>
  );
}
