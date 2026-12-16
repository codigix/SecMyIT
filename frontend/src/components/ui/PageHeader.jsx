import { Link } from 'react-router-dom';
import Icon from './Icon';
import './pageHeader.css';

/** Nearest breadcrumb with a link, before the current page: the list a detail page belongs to. */
const parentOf = (breadcrumbs = []) => breadcrumbs.slice(0, -1).reverse().find((c) => c.to);

/**
 * breadcrumbs: [{ label, to? }] — last item is the current page.
 * back: { label, to } | false — back button beside the title. By default it points to the
 * nearest linked breadcrumb (e.g. Customer PO list on a PO page); pass false to hide it.
 */
export default function PageHeader({ breadcrumbs, title, description, badge, actions, back }) {
  const parent = back === false ? null : back || parentOf(breadcrumbs);

  return (
    <header className="page-header">
      {breadcrumbs && (
        <nav className="crumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((c, i) => (
            <span key={c.label} className="crumbs__item">
              {i > 0 && <Icon name="chevronRight" size={13} />}
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
      )}
      <div className="page-header__row">
        <div className="page-header__main">
          {parent && (
            <Link to={parent.to} className="page-back" title={`Back to ${parent.label}`} aria-label={`Back to ${parent.label}`}>
              <Icon name="chevronLeft" size={16} />
              <span>Back</span>
            </Link>
          )}
          <div>
            <div className="row">
              <h1 className="page-header__title">{title}</h1>
              {badge}
            </div>
            {description && <p className="page-header__desc">{description}</p>}
          </div>
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
    </header>
  );
}
