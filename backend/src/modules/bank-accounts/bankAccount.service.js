import { NotFoundError } from '../../common/errors/AppError.js';
import { round2, sumBy } from '../../common/utils/money.js';
import { Validator, clean, isValidDate, toNumber } from '../../common/utils/validation.js';
import { paymentReceivedRepository } from '../payments-received/paymentReceived.repository.js';
import { purchaseInvoiceRepository } from '../purchase-invoices/purchaseInvoice.repository.js';
import { DOC_STATUS } from '../sales-workflow/workflow.constants.js';
import { bankAccountRepository } from './bankAccount.repository.js';

/**
 * Current balance = opening balance (as on openingDate)
 *   + confirmed customer receipts credited to the account on/after that date
 *   − vendor payments debited from the account on/after that date.
 */
function presentAccount(account, receipts, billPayments) {
  const from = account.openingDate || '';
  const credits = receipts.filter((r) => r.bankAccountId === account.id && r.status === DOC_STATUS.CONFIRMED && r.receiptDate >= from);
  const debits = billPayments.filter((p) => p.bankAccountId === account.id && p.paymentDate >= from);
  const openingBalance = toNumber(account.openingBalance);
  const totalIn = sumBy(credits, (r) => r.amount);
  const totalOut = sumBy(debits, (p) => p.amount);
  return {
    ...account,
    openingBalance,
    openingDate: account.openingDate || '',
    totalIn,
    totalOut,
    currentBalance: round2(openingBalance + totalIn - totalOut),
  };
}

export function parseOpeningBalanceDto(body = {}) {
  const v = new Validator();
  const dto = { openingBalance: toNumber(body.openingBalance, NaN), openingDate: clean(body.openingDate) };
  v.check(Number.isFinite(dto.openingBalance), 'openingBalance', 'Enter the opening balance');
  v.check(isValidDate(dto.openingDate), 'openingDate', 'Valid "balance as on" date is required');
  v.throwIfInvalid();
  return dto;
}

export const bankAccountService = {
  async list() {
    const [accounts, receipts, bills] = await Promise.all([
      bankAccountRepository.findAll(),
      paymentReceivedRepository.findAll(),
      purchaseInvoiceRepository.findAll(),
    ]);
    const billPayments = bills.flatMap((b) => b.payments || []);
    return accounts.map((a) => presentAccount(a, receipts, billPayments));
  },

  async getById(id) {
    const account = (await this.list()).find((a) => a.id === id);
    if (!account) throw new NotFoundError('Bank account');
    return account;
  },

  /** Sets the opening balance the running balance starts from. */
  async updateOpening(id, dto) {
    const updated = await bankAccountRepository.update(id, dto);
    if (!updated) throw new NotFoundError('Bank account');
    return this.getById(id);
  },
};
