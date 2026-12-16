import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';
import './combobox.css';

const norm = (s) => String(s ?? '').toLowerCase();
const LIST_MAX = 280;

/**
 * Searchable dropdown used for every select in the app.
 *  - Type to filter; ↑ ↓ Enter Esc work as expected.
 *  - options: [{ value, label, group? }] — `group` renders section headers.
 *  - emptyLabel: adds a first row that clears the value (like a <select> placeholder option).
 *  - creatable: also accepts typed text that is not in the list.
 *  - onChange receives { target: { value, name } }, so it is a drop-in for <select onChange>.
 */
export default function Combobox({
  value,
  options = [],
  onChange,
  name,
  placeholder = 'Select…',
  emptyLabel,
  creatable = false,
  disabled = false,
  className = 'control',
  minListWidth = 220,
  ...rest
}) {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const hasValue = value !== undefined && value !== null && value !== '';
  const selected = options.find((o) => String(o.value) === String(value ?? ''));
  const display = selected ? selected.label : hasValue && creatable ? String(value) : '';

  const rows = useMemo(() => {
    const q = typing ? norm(query).trim() : '';
    const matches = q ? options.filter((o) => norm(o.label).includes(q) || norm(o.group).includes(q)) : options;
    const typed = query.trim();
    const canCreate = creatable && typing && typed && !options.some((o) => norm(o.label) === norm(typed) || norm(o.value) === norm(typed));
    return [
      ...(emptyLabel !== undefined && !q ? [{ kind: 'clear', value: '', label: emptyLabel }] : []),
      ...matches.map((o) => ({ kind: 'option', ...o })),
      ...(canCreate ? [{ kind: 'create', value: typed, label: typed }] : []),
    ];
  }, [options, query, typing, creatable, emptyLabel]);

  const emit = (next) => onChange?.({ target: { value: next, name } });

  const close = () => {
    setOpen(false);
    setTyping(false);
    setQuery('');
  };

  const choose = (row) => {
    if (row) emit(row.value);
    close();
  };

  /** Typed text that exactly matches an option picks it; otherwise (creatable) keeps the text. */
  const commitTyped = () => {
    const typed = query.trim();
    if (!typing || !typed) return;
    const match = options.find((o) => norm(o.label) === norm(typed) || norm(o.value) === norm(typed));
    if (match) emit(match.value);
    else if (creatable) emit(typed);
  };

  const openList = () => {
    if (disabled) return;
    const idx = rows.findIndex((r) => r.kind !== 'clear' && String(r.value) === String(value ?? ''));
    setActive(Math.max(idx, 0));
    setOpen(true);
  };

  // Position the floating list under (or above) the input; follow scrolling and resizing.
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const r = inputRef.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom - 8;
      const above = r.top - 8;
      const up = below < 200 && above > below;
      setPos({
        left: Math.min(r.left, window.innerWidth - Math.max(r.width, minListWidth) - 8),
        width: Math.max(r.width, minListWidth),
        top: up ? undefined : r.bottom + 4,
        bottom: up ? window.innerHeight - r.top + 4 : undefined,
        maxHeight: Math.min(LIST_MAX, up ? above : below),
      });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, minListWidth]);

  useEffect(() => {
    if (open) listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKeyDown = (e) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.min(a + 1, rows.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (open) setActive((a) => Math.max(a - 1, 0));
        break;
      case 'Enter':
        if (!open) return;
        e.preventDefault();
        if (rows[active]) choose(rows[active]);
        else {
          commitTyped();
          close();
        }
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        break;
      case 'Tab':
        if (open) {
          commitTyped();
          close();
        }
        break;
      default:
    }
  };

  let lastGroup;

  return (
    <div className={`cbx ${open ? 'is-open' : ''} ${disabled ? 'is-disabled' : ''}`}>
      <input
        {...rest}
        ref={inputRef}
        className={`${className} cbx__input`}
        value={typing ? query : display}
        placeholder={placeholder}
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && rows[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        onFocus={(e) => {
          e.target.select();
          openList();
        }}
        onClick={() => !open && openList()}
        onChange={(e) => {
          setQuery(e.target.value);
          setTyping(true);
          setOpen(true);
          setActive(0);
        }}
        onBlur={() => {
          commitTyped();
          close();
        }}
        onKeyDown={onKeyDown}
      />
      <button
        type="button"
        className="cbx__toggle"
        tabIndex={-1}
        aria-label={open ? 'Close list' : 'Open list'}
        disabled={disabled}
        onMouseDown={(e) => {
          e.preventDefault();
          if (open) close();
          else inputRef.current?.focus();
        }}
      >
        <Icon name="chevronDown" size={15} />
      </button>

      {open &&
        pos &&
        createPortal(
          <ul
            id={listId}
            ref={listRef}
            className="cbx-list"
            role="listbox"
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
            onMouseDown={(e) => e.preventDefault()}
          >
            {rows.length === 0 && <li className="cbx-list__empty">No matches{creatable ? '' : ' — pick from the list'}</li>}
            {rows.map((row, i) => {
              const header = row.group && row.group !== lastGroup ? row.group : null;
              lastGroup = row.group;
              const isSelected = row.kind === 'option' && String(row.value) === String(value ?? '');
              return (
                <li key={`${row.kind}-${row.value}-${i}`} role="presentation">
                  {header && <div className="cbx-list__group">{header}</div>}
                  <div
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={isSelected}
                    data-active={i === active}
                    className={`cbx-list__opt cbx-list__opt--${row.kind} ${i === active ? 'is-active' : ''} ${isSelected ? 'is-selected' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(row)}
                  >
                    {row.kind === 'create' ? (
                      <>
                        <Icon name="plus" size={14} /> Use “{row.label}”
                      </>
                    ) : (
                      <span className="cbx-list__label">{row.label}</span>
                    )}
                    {isSelected && <Icon name="check" size={14} />}
                  </div>
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
