import { ConflictError, NotFoundError, ValidationError } from '../../common/errors/AppError.js';
import { round2, sumBy } from '../../common/utils/money.js';
import { Validator, clean, isValidDate, toNumber } from '../../common/utils/validation.js';
import { paymentReceivedRepository } from '../payments-received/paymentReceived.repository.js';
import { purchaseInvoiceRepository } from '../purchase-invoices/purchaseInvoice.repository.js';
import { DOC_STATUS } from '../sales-workflow/workflow.constants.js';
import { bankAccountRepository } from './bankAccount.repository.js';

export const ACCOUNT_TYPES = ['Current', 'Savings', 'Overdraft (OD)', 'Cash Credit (CC)'];
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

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
  const used = receipts.some((r) => r.bankAccountId === account.id) || billPayments.some((p) => p.bankAccountId === account.id);
  return {
    accountType: 'Current',
    branch: '',
    status: 'Active',
    ...account,
    openingBalance,
    openingDate: account.openingDate || '',
    totalIn,
    totalOut,
    currentBalance: round2(openingBalance + totalIn - totalOut),
    transactions: credits.length + debits.length,
    canDelete: !used,
  };
}

const masked = (number) => `XXXX ${number.slice(-4)}`;

/**
 * Body for create (POST) and update (PUT). On update the account number may be left
 * blank to keep the stored one (older accounts only have the masked number).
 */
export function parseBankAccountDto(body = {}, { existing } = {}) {
  const v = new Validator();
  const accountNumber = clean(body.accountNumber).replace(/\s/g, '');
  const dto = {
    bankName: clean(body.bankName),
    accountName: clean(body.accountName),
    accountType: ACCOUNT_TYPES.includes(body.accountType) ? body.accountType : 'Current',
    ifsc: clean(body.ifsc).toUpperCase(),
    branch: clean(body.branch),
    openingBalance: toNumber(body.openingBalance, NaN),
    openingDate: clean(body.openingDate),
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
  };

  v.check(dto.bankName, 'bankName', 'Bank name is required');
  v.check(dto.accountName, 'accountName', 'Account name is required');
  if (accountNumber || !existing?.accountMasked) {
    v.check(/^\d{6,18}$/.test(accountNumber), 'accountNumber', 'Account number: 6-18 digits');
  }
  v.check(IFSC_RE.test(dto.ifsc), 'ifsc', 'Enter a valid IFSC, e.g. HDFC0001234');
  v.check(Number.isFinite(dto.openingBalance), 'openingBalance', 'Enter the opening balance');
  v.check(isValidDate(dto.openingDate), 'openingDate', 'Valid "balance as on" date is required');
  v.throwIfInvalid();

  if (accountNumber) {
    dto.accountNumber = accountNumber;
    dto.accountMasked = masked(accountNumber);
  }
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

  async getRaw(id) {
    const account = await bankAccountRepository.findById(id);
    if (!account) throw new NotFoundError('Bank account');
    return account;
  },

  async create(dto) {
    const all = await bankAccountRepository.findAll();
    if (all.some((a) => a.accountNumber && a.accountNumber === dto.accountNumber)) {
      throw new ValidationError({ accountNumber: 'This account number is already added' });
    }
    const created = await bankAccountRepository.create(dto);
    return this.getById(created.id);
  },

  async update(id, dto) {
    await this.getRaw(id);
    const all = await bankAccountRepository.findAll();
    if (dto.accountNumber && all.some((a) => a.id !== id && a.accountNumber === dto.accountNumber)) {
      throw new ValidationError({ accountNumber: 'This account number is already added' });
    }
    await bankAccountRepository.update(id, dto);
    return this.getById(id);
  },

  /** Only an account with no receipts or vendor payments can be deleted. */
  async remove(id) {
    const account = await this.getById(id);
    if (!account.canDelete) throw new ConflictError('Payments are recorded against this account. Mark it Inactive instead.');
    await bankAccountRepository.remove(id);
    return { id };
  },
};
