import './button.css';

export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="row" style={{ justifyContent: 'center', padding: 48, color: 'var(--text-muted)' }}>
      <span className="btn__spin" />
      {label}
    </div>
  );
}
