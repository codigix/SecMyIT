import { Validator, clean, isValidDate, pickAction } from '../../common/utils/validation.js';

export function parseSalesOrderDto(body = {}) {
  const v = new Validator();
  const dto = {
    poId: clean(body.poId),
    orderDate: clean(body.orderDate),
    expectedDate: clean(body.expectedDate),
    remarks: clean(body.remarks),
    action: pickAction(body.action, ['save', 'confirm']),
  };

  v.check(dto.poId, 'poId', 'Select a customer PO');
  v.check(isValidDate(dto.orderDate), 'orderDate', 'Valid order date is required');
  v.check(isValidDate(dto.expectedDate), 'expectedDate', 'Valid expected completion date is required');
  if (isValidDate(dto.orderDate) && isValidDate(dto.expectedDate)) {
    v.check(dto.expectedDate >= dto.orderDate, 'expectedDate', 'Completion cannot be before the order date');
  }
  v.throwIfInvalid();
  return dto;
}
