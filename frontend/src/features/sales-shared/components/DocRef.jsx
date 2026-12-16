import { Link } from 'react-router-dom';

/** Document number (optionally linked) with a muted second line. */
export default function DocRef({ code, sub, to }) {
  return (
    <div className="doc-ref">
      {to ? (
        <Link to={to} className="doc-ref__code" onClick={(e) => e.stopPropagation()}>{code}</Link>
      ) : (
        <strong className="doc-ref__code">{code}</strong>
      )}
      {sub && <span>{sub}</span>}
    </div>
  );
}
