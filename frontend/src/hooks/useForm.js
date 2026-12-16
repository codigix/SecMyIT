import { useCallback, useState } from 'react';

/** Minimal form state: values, field errors and helpers. Rules live with each feature. */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const clearError = useCallback((name) => setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e)), []);

  const setField = useCallback(
    (name, value) => {
      setValues((v) => ({ ...v, [name]: value }));
      clearError(name);
    },
    [clearError],
  );

  /** Merge several fields at once (auto-fill). */
  const patch = useCallback((changes) => setValues((v) => ({ ...v, ...changes })), []);

  /** Runs `rules(values)`; returns true when there are no errors. */
  const validate = (rules) => {
    const next = rules(values);
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  return { values, errors, setField, patch, setValues, setErrors, clearError, validate };
}
