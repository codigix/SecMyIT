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

export function SelectInput({ label, error, hint, required, span, options, placeholder, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} span={span}>
      <select className="control" {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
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
