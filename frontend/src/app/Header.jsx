import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import './header.css';

export default function Header({ reminders = 0 }) {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Ctrl/Cmd + K focuses the search box.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="header">
      <label className="header__search">
        <Icon name="search" size={18} />
        <input ref={searchRef} placeholder="Search here… (e.g. Customer, PO, Invoice)" />
        <kbd>Ctrl + K</kbd>
      </label>

      <div className="header__right">
        <div className="header__company" title="Current company">
          <Icon name="building" size={20} />
          <strong>SecMyIT Technologies</strong>
        </div>
        <button
          type="button"
          className="header__icon"
          aria-label={`Invoice reminders: ${reminders} need action`}
          title={reminders ? `${reminders} milestone(s) need action` : 'Invoice reminders'}
          onClick={() => navigate('/sales/reminders')}
        >
          <Icon name="bell" size={21} />
          {reminders > 0 && <span className="header__dot">{reminders > 9 ? '9+' : reminders}</span>}
        </button>
        <button type="button" className="header__icon" aria-label="Help">
          <Icon name="help" size={21} />
        </button>
        <button type="button" className="header__user">
          <span className="header__avatar">AK</span>
          <span className="header__user-text">
            <strong>Accounts Team</strong>
            <small>ERP Administrator</small>
          </span>
          <Icon name="chevronDown" size={16} />
        </button>
      </div>
    </header>
  );
}
