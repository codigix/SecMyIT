import { NotFoundError, ValidationError, ensure } from '../../common/errors/AppError.js';
import { nextDocNumber } from '../../common/utils/documentNumber.js';
import { filterDocuments, paginate } from '../../common/utils/listQuery.js';
import { formatAmount, round2, sumBy } from '../../common/utils/money.js';
import { bankAccountRepository } from '../bank-accounts/bankAccount.repository.js';
import { purchaseOrderService } from '../purchase-orders/po.service.js';
import { salesOrderService } from '../sales-orders/salesOrder.service.js';
import { confirmedReceipts } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS, isIssued } from '../sales-workflow/workflow.constants.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { presentPaymentReceived } from './paymentReceived.presenter.js';
import { customerStatements } from './paymentReceived.statement.js';
import { paymentReceivedRepository as repo } from './paymentReceived.repository.js';

const SEARCH_FIELDS = ['code', 'piCode', 'poCode', 'customerPoNumber', 'customerName', 'engagementName', 'referenceNo'];
const EVENT = 'Payment';

/** Amount still open on a PI, ignoring the receipt being edited. */
const remainingOnPi = (pi, data, selfId) =>
  round2(pi.total - sumBy(confirmedReceipts(data.receipts, pi.id).filter((r) => r.id !== selfId), (r) => r.amount));

function assertWithinBalance(amount, pi, data, selfId) {
  const remaining = remainingOnPi(pi, data, selfId);
  if (amount > remaining + 0.005) {
    throw new ValidationError({ amount: `Only ${formatAmount(remaining, pi.currency)} is pending on ${pi.code}` });
  }
}

/** Auto-fills customer, PO, order and invoice amount from the selected proforma invoice. */
async function fieldsFromPi(dto, data, selfId = null) {
  const pi = data.pis.find((p) => p.id === dto.piId);
  if (!pi) throw new ValidationError({ piId: 'Proforma invoice not found' });
  if (!isIssued(pi)) throw new ValidationError({ piId: 'Submit the proforma invoice before recording payment' });
  assertWithinBalance(dto.amount, pi, data, selfId);

  let bankAccountName = '';
  if (dto.mode !== 'Cash') {
    const bank = await bankAccountRepository.findById(dto.bankAccountId);
    if (!bank) throw new ValidationError({ bankAccountId: 'Select the bank account credited' });
    bankAccountName = `${bank.bankName} · ${bank.accountMasked}`;
  }

  return {
    piId: pi.id,
    piCode: pi.code,
    poId: pi.poId,
    poCode: pi.poCode,
    customerPoNumber: pi.customerPoNumber,
    salesOrderId: pi.salesOrderId,
    soCode: pi.soCode,
    customerId: pi.customerId,
    customerName: pi.customerName,
    engagementName: pi.engagementName,
    billTo: pi.billTo,
    milestoneName: pi.milestoneName,
    currency: pi.currency,
    invoiceAmount: pi.total,
    receiptDate: dto.receiptDate,
    amount: dto.amount,
    mode: dto.mode,
    bankAccountId: dto.mode === 'Cash' ? '' : dto.bankAccountId,
    bankAccountName,
    referenceNo: dto.referenceNo,
    proof: dto.proof,
    remarks: dto.remarks,
  };
}

export const paymentReceivedService = {
  async list(query) {
    const data = await loadSalesData();
    const rows = filterDocuments(data.receipts, query, { dateField: 'receiptDate', searchFields: SEARCH_FIELDS })
      .map((r) => presentPaymentReceived(r, data))
      .filter((r) => !query.status || r.status === query.status);
    const confirmed = rows.filter((r) => r.status === DOC_STATUS.CONFIRMED);
    const summary = {
      total: rows.length,
      received: sumBy(confirmed, (r) => r.amount),
      partial: confirmed.filter((r) => r.paymentType === 'Partial').length,
      drafts: rows.filter((r) => r.status === DOC_STATUS.DRAFT).length,
      statements: customerStatements(data, query),
    };
    return { ...paginate(rows, query), summary };
  },

  async getRecord(id) {
    const receipt = await repo.findById(id);
    if (!receipt) throw new NotFoundError('Payment receipt');
    return receipt;
  },

  async getById(id) {
    const [receipt, data] = await Promise.all([this.getRecord(id), loadSalesData()]);
    return presentPaymentReceived(receipt, data, { full: true });
  },

  async create(dto) {
    const data = await loadSalesData();
    const fields = await fieldsFromPi(dto, data);
    const created = await repo.create({ code: nextDocNumber(data.receipts, 'RCPT', new Date(dto.receiptDate)), ...fields, status: DOC_STATUS.DRAFT });
    return dto.action === 'confirm' ? this.confirm(created.id) : this.getById(created.id);
  },

  async update(id, dto) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft receipts can be edited.');
    const data = await loadSalesData();
    await repo.update(id, await fieldsFromPi(dto, data, id));
    return dto.action === 'confirm' ? this.confirm(id) : this.getById(id);
  },

  /** Posts the receipt: it now counts against the PI and may complete the milestone. */
  async confirm(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft receipts can be confirmed.');
    const data = await loadSalesData();
    const pi = data.pis.find((p) => p.id === record.piId);
    ensure(pi && isIssued(pi), 'The proforma invoice is no longer open for payment.');
    assertWithinBalance(record.amount, pi, data, id);

    await repo.update(id, { status: DOC_STATUS.CONFIRMED, confirmedAt: new Date().toISOString() });
    await purchaseOrderService.addEvent(
      record.poId,
      EVENT,
      `${record.code}: ${formatAmount(record.amount, record.currency)} received against ${record.piCode} (${record.milestoneName})`,
    );
    await salesOrderService.syncClosure(record.poId);
    return this.getById(id);
  },

  async cancel(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.CONFIRMED, 'Only confirmed receipts can be cancelled.');
    await repo.update(id, { status: DOC_STATUS.CANCELLED });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} cancelled – ${formatAmount(record.amount, record.currency)} reversed`);
    await salesOrderService.syncClosure(record.poId);
    return this.getById(id);
  },

  async remove(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft receipts can be deleted.');
    await repo.remove(id);
  },
};
