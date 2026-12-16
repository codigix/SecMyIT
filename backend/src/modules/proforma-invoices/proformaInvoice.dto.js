import { Validator, clean, isValidDate, pickAction } from '../../common/utils/validation.js';

export function parseProformaInvoiceDto(body = {}) {
  const v = new Validator();
  const dto = {
    poId: clean(body.poId),
    milestoneId: clean(body.milestoneId),
    piDate: clean(body.piDate),
    dueDate: clean(body.dueDate),
    terms: clean(body.terms),
    notes: clean(body.notes),
    action: pickAction(body.action, ['draft', 'submit']),
  };

  v.check(dto.poId, 'poId', 'Select a customer PO');
  v.check(dto.milestoneId, 'milestoneId', 'Select a pending milestone');
  v.check(isValidDate(dto.piDate), 'piDate', 'Valid PI date is required');
  v.check(isValidDate(dto.dueDate), 'dueDate', 'Valid payment due date is required');
  if (isValidDate(dto.piDate) && isValidDate(dto.dueDate)) {
    v.check(dto.dueDate >= dto.piDate, 'dueDate', 'Due date cannot be before the PI date');
  }
  v.throwIfInvalid();
  return dto;
}
