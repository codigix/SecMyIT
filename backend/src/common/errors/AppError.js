export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

export class ValidationError extends AppError {
  constructor(errors, message = 'Validation failed') {
    super(message, 422, errors);
  }
}

/** The request is valid but the document's workflow state does not allow it. */
export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}

/** Throws a ConflictError unless `allowed` is true. */
export const ensure = (allowed, message) => {
  if (!allowed) throw new ConflictError(message);
};
