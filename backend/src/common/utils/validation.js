import { ValidationError } from '../errors/AppError.js';

export const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';
export const isValidDate = (v) => isNonEmptyString(v) && !Number.isNaN(Date.parse(v));
export const toNumber = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
export const clean = (v) => (typeof v === 'string' ? v.trim() : '');

/** Picks body.action when allowed, otherwise the first allowed value. */
export const pickAction = (value, allowed) => (allowed.includes(value) ? value : allowed[0]);

/** Collects field errors, then throws one ValidationError. */
export class Validator {
  constructor() {
    this.errors = {};
  }

  fail(field, message) {
    if (!this.errors[field]) this.errors[field] = message;
    return this;
  }

  check(condition, field, message) {
    if (!condition) this.fail(field, message);
    return this;
  }

  throwIfInvalid() {
    if (Object.keys(this.errors).length) throw new ValidationError(this.errors);
  }
}

export const pad = (n, size = 4) => String(n).padStart(size, '0');
