import { formatDateTime } from '../../../utils/format';
import { EVENT_TONE } from '../constants';

/** Workflow history, newest first. events: [{ status, note, at }] */
export default function Timeline({ events = [] }) {
  return (
    <ol className="timeline">
      {[...events].reverse().map((e, i) => (
        <li key={`${e.at}-${i}`} className={`timeline__item timeline__item--${EVENT_TONE[e.status] || 'neutral'}`}>
          <span className="timeline__dot" />
          <div>
            <strong>{e.status}</strong>
            {e.note && <p>{e.note}</p>}
            <time className="muted">{formatDateTime(e.at)}</time>
          </div>
        </li>
      ))}
    </ol>
  );
}
