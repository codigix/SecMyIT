import './card.css';

export default function Card({ title, subtitle, actions, flush = false, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card__head">
          <div>
            {title && <h3 className="card__title">{title}</h3>}
            {subtitle && <p className="card__sub">{subtitle}</p>}
          </div>
          {actions && <div className="row">{actions}</div>}
        </header>
      )}
      <div className={flush ? '' : 'card__body'}>{children}</div>
    </section>
  );
}
