import { useEffect } from 'react';
import Button from './Button';
import './drawer.css';

/** Right-side slide-in panel with a sticky header and footer. */
export default function Drawer({ open = true, title, subtitle, width = 720, className = '', onClose, footer, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <aside className={`drawer ${className}`.trim()} style={{ width }} role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer__head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <Button variant="ghost" iconOnly icon="close" onClick={onClose} aria-label="Close" />
        </header>
        <div className="drawer__body">{children}</div>
        {footer && <footer className="drawer__foot">{footer}</footer>}
      </aside>
    </div>
  );
}
