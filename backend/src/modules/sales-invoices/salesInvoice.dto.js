import { parseAttachment } from '../../common/utils/attachment.js';
import { Validator, clean, isValidDate, pickAction } from '../../common/utils/validation.js';

export function parseSalesInvoiceDto(body = {}) {
  const v = new Validator();
  const dto = {
    piId: clean(body.piId),
    invoiceDate: clean(body.invoiceDate),
    dueDate: clean(body.dueDate),
    description: clean(body.description),
    attachment: parseAttachment(body.attachment, v),
    action: pickAction(body.action, ['draft', 'submit']),
  };

  v.check(dto.piId, 'piId', 'Select the proforma invoice / milestone being billed');
  v.check(isValidDate(dto.invoiceDate), 'invoiceDate', 'Valid invoice date is required');
  v.check(isValidDate(dto.dueDate), 'dueDate', 'Valid due date is required');
  if (isValidDate(dto.invoiceDate) && isValidDate(dto.dueDate)) {
    v.check(dto.dueDate >= dto.invoiceDate, 'dueDate', 'Due date cannot be before the invoice date');
  }
  v.throwIfInvalid();
  return dto;
}
