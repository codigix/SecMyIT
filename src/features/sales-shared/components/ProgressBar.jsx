/** Thin progress bar with a % label; tone follows completion. */
export default function ProgressBar({ percent = 0, label }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const tone = value >= 100 ? 'done' : value > 0 ? 'mid' : 'none';
  return (
    <div className={`progress progress--${tone}`}>
      <div className="progress__bar"><i style={{ width: `${value}%` }} /></div>
      <span className="num">{label ?? `${value}%`}</span>
    </div>
  );
}
