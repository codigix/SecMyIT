import { randomUUID } from '../../common/utils/id.js';
import { NotFoundError, ValidationError, ensure } from '../../common/errors/AppError.js';
import { todayISO } from '../../common/utils/dates.js';
import { round2, sumBy } from '../../common/utils/money.js';
import { pad } from '../../common/utils/validation.js';
import { bankAccountRepository } from '../bank-accounts/bankAccount.repository.js';
import { presentPurchaseInvoice } from './purchaseInvoice.presenter.js';
import { purchaseInvoiceRepository as repo } from './purchaseInvoice.repository.js';

/** PUR-2026-0001… numbered per calendar year of the invoice date. */
const nextCode = (rows, date) => {
  const year = date.slice(0, 4);
  const max = rows
    .map((r) => Number(new RegExp(`^PUR-${year}-(\\d+)$`).exec(r.code || '')?.[1]))
    .filter(Number.isFinite)
    .reduce((m, n) => Math.max(m, n), 0);
  return `PUR-${year}-${pad(max + 1)}`;
};

const sameBill = (a, dto) =>
  a.vendorName.trim().toLowerCase() === dto.vendorName.toLowerCase() && a.billNo.trim().toLowerCase() === dto.billNo.toLowerCase();

const withTotals = (dto) => {
  const taxAmount = round2((dto.amount * dto.taxPercent) / 100);
  return { ...dto, amount: round2(dto.amount), taxAmount, total: round2(dto.amount + taxAmount) };
};

const DUPLICATE = { billNo: 'This vendor invoice number is already entered' };

export const purchaseInvoiceService = {
  async list({ search, status } = {}) {
    const today = todayISO();
    const q = (search || '').trim().toLowerCase();
    return (await repo.findAll())
      .map((b) => presentPurchaseInvoice(b, today))
      .filter((b) => !q || `${b.code} ${b.vendorName} ${b.billNo} ${b.category}`.toLowerCase().includes(q))
      .filter((b) => {
        if (!status) return true;
        if (status === 'overdue') return b.overdue;
        if (status === 'due') return b.dueSoon;
        return b.paymentStatus === status;
      })
      .sort((a, b) => b.billDate.localeCompare(a.billDate) || b.code.localeCompare(a.code));
  },

  async getRaw(id) {
    const bill = await repo.findById(id);
    if (!bill) throw new NotFoundError('Purchase invoice');
    return bill;
  },

  async getById(id) {
    return presentPurchaseInvoice(await this.getRaw(id), todayISO());
  },

  async create(dto) {
    const rows = await repo.findAll();
    if (rows.some((r) => sameBill(r, dto))) throw new ValidationError(DUPLICATE);
    const bill = await repo.create({ code: nextCode(rows, dto.billDate), ...withTotals(dto), payments: [] });
    return presentPurchaseInvoice(bill, todayISO());
  },

  async update(id, dto) {
    const bill = await this.getRaw(id);
    const rows = await repo.findAll();
    if (rows.some((r) => r.id !== id && sameBill(r, dto))) throw new ValidationError(DUPLICATE);
    const next = withTotals(dto);
    const paid = sumBy(bill.payments || [], (p) => p.amount);
    if (next.total < paid - 0.005) throw new ValidationError({ amount: `Total cannot be less than the ${paid} already paid` });
    return presentPurchaseInvoice(await repo.update(id, next), todayISO());
  },

  async remove(id) {
    const bill = await this.getRaw(id);
    ensure(!(bill.payments || []).length, 'Delete the payments made against this invoice first.');
    await repo.remove(id);
    return { id };
  },

  /** Record money paid to the vendor; it reduces Amount Payable and the bank balance. */
  async addPayment(id, dto) {
    const bill = presentPurchaseInvoice(await this.getRaw(id), todayISO());
    ensure(bill.balance > 0, 'This purchase invoice is already fully paid.');
    if (dto.amount > bill.balance + 0.005) throw new ValidationError({ amount: `Cannot exceed the balance of ${bill.balance}` });
    if (dto.paymentDate < bill.billDate) throw new ValidationError({ paymentDate: 'Payment date cannot be before the invoice date' });

    let bankAccountName = '';
    if (dto.bankAccountId) {
      const bank = await bankAccountRepository.findById(dto.bankAccountId);
      if (!bank) throw new ValidationError({ bankAccountId: 'Bank account not found' });
      bankAccountName = `${bank.bankName} · ${bank.accountMasked}`;
    }
    const payment = { id: randomUUID(), ...dto, bankAccountId: dto.mode === 'Cash' ? '' : dto.bankAccountId, bankAccountName, recordedAt: new Date().toISOString() };
    const updated = await repo.update(id, { payments: [...(bill.payments || []), payment] });
    return presentPurchaseInvoice(updated, todayISO());
  },

  async removePayment(id, paymentId) {
    const bill = await this.getRaw(id);
    const payments = bill.payments || [];
    if (!payments.some((p) => p.id === paymentId)) throw new NotFoundError('Payment');
    const updated = await repo.update(id, { payments: payments.filter((p) => p.id !== paymentId) });
    return presentPurchaseInvoice(updated, todayISO());
  },
};
