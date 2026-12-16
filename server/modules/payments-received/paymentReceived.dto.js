import { parseAttachment } from '../../common/utils/attachment.js';
import { Validator, clean, isValidDate, pickAction, toNumber } from '../../common/utils/validation.js';
import { PAYMENT_MODES } from '../sales-workflow/workflow.constants.js';

export function parsePaymentReceivedDto(body = {}) {
  const v = new Validator();
  const dto = {
    piId: clean(body.piId),
    receiptDate: clean(body.receiptDate),
    amount: toNumber(body.amount),
    mode: clean(body.mode),
    bankAccountId: clean(body.bankAccountId),
    referenceNo: clean(body.referenceNo),
    proof: parseAttachment(body.proof, v, 'proof'),
    remarks: clean(body.remarks),
    action: pickAction(body.action, ['draft', 'confirm']),
  };

  v.check(dto.piId, 'piId', 'Select a proforma invoice');
  v.check(isValidDate(dto.receiptDate), 'receiptDate', 'Valid payment date is required');
  v.check(dto.amount > 0, 'amount', 'Enter the amount received');
  v.check(PAYMENT_MODES.includes(dto.mode), 'mode', 'Select a payment mode');
  if (dto.mode && dto.mode !== 'Cash') {
    v.check(dto.bankAccountId, 'bankAccountId', 'Select the bank account credited');
    v.check(dto.referenceNo, 'referenceNo', 'Transaction reference is required');
  }
  v.throwIfInvalid();
  return dto;
}
