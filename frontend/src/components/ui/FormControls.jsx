import Combobox from './Combobox';
import './form.css';

/** Label + control + error wrapper shared by every input. */
export function Field({ label, error, hint, required, span = 1, children }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`} style={{ gridColumn: `span ${span}` }}>
      {label && (
        <span className="field__label">
          {label}
          {required && <b className="field__req"> *</b>}
        </span>
      )}
      {children}
      {error ? <span className="field__msg">{error}</span> : hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function TextInput({ label, error, hint, required, span, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} span={span}>
      <input className="control" {...rest} />
    </Field>
  );
}

/**
 * Searchable dropdown field. `placeholder` also adds a "clear" row (like a <select> placeholder option).
 * `creatable` accepts typed text that is not in the list.
 */
export function SelectInput({ label, error, hint, required, span, options, placeholder, creatable, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} span={span}>
      <Combobox
        options={options}
        placeholder={placeholder ?? (creatable ? 'Search or type…' : 'Search…')}
        emptyLabel={placeholder}
        creatable={creatable}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({ label, error, hint, required, span, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} span={span}>
      <textarea className="control control--area" rows={3} {...rest} />
    </Field>
  );
}

export function FormGrid({ cols = 2, children }) {
  return (
    <div className="form-grid" style={{ '--cols': cols }}>
      {children}
    </div>
  );
}
