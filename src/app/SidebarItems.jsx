import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Icon from '../components/ui/Icon';

/** Single link. Unbuilt modules render as a muted "Soon" row instead of a dead link. */
export function SidebarLink({ item, nested = false, count = 0 }) {
  const content = (
    <>
      {item.icon && <Icon name={item.icon} size={19} />}
      <span className="sb-link__text">{item.label}</span>
      {!item.ready && <em className="sb-soon">Soon</em>}
      {count > 0 && <em className="sb-count">{count}</em>}
    </>
  );
  const cls = `sb-link ${nested ? 'sb-link--nested' : ''}`;

  return item.ready ? (
    <NavLink to={item.path} title={item.label} className={cls}>
      {content}
    </NavLink>
  ) : (
    <span title={item.label} className={`${cls} is-disabled`}>
      {content}
    </span>
  );
}

/** Collapsible group; opens automatically when one of its children is the current route. */
export function SidebarGroup({ item, badges = {} }) {
  const { pathname } = useLocation();
  const hasActiveChild = item.children.some((c) => c.ready && pathname.startsWith(c.path));
  const [open, setOpen] = useState(hasActiveChild);

  return (
    <div className="sb-group">
      <button
        type="button"
        title={item.label}
        className={`sb-link sb-link--group ${hasActiveChild ? 'has-active' : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={item.icon} size={19} />
        <span className="sb-link__text">{item.label}</span>
        <Icon name="chevronDown" size={16} className={`sb-chevron ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <div className="sb-group__children">
          {item.children.map((child) => (
            <SidebarLink key={child.key} item={child} nested count={badges[child.badge] || 0} />
          ))}
        </div>
      )}
    </div>
  );
}
