import { NotFoundError, ValidationError, ensure } from '../../common/errors/AppError.js';
import { nextDocNumber } from '../../common/utils/documentNumber.js';
import { filterDocuments, paginate } from '../../common/utils/listQuery.js';
import { sumBy } from '../../common/utils/money.js';
import { purchaseOrderService } from '../purchase-orders/po.service.js';
import { salesOrderService } from '../sales-orders/salesOrder.service.js';
import { DOC_STATUS, isActive, isIssued } from '../sales-workflow/workflow.constants.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { presentSalesInvoice } from './salesInvoice.presenter.js';
import { salesInvoiceRepository as repo } from './salesInvoice.repository.js';

const SEARCH_FIELDS = ['code', 'piCode', 'poCode', 'customerPoNumber', 'soCode', 'customerName', 'engagementName'];
const EVENT = 'Sales Invoice';

/** Auto-fills everything from the proforma invoice; one live sales invoice per PI. */
function fieldsFromPi(dto, data, selfId = null) {
  const pi = data.pis.find((p) => p.id === dto.piId);
  if (!pi) throw new ValidationError({ piId: 'Proforma invoice not found' });
  if (!isIssued(pi)) throw new ValidationError({ piId: 'Submit the proforma invoice first' });
  const existing = data.invoices.find((i) => i.piId === pi.id && isActive(i) && i.id !== selfId);
  if (existing) throw new ValidationError({ piId: `${existing.code} already bills this milestone` });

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
    engagementType: pi.engagementType,
    sacCodes: pi.sacCodes,
    serviceLines: pi.serviceLines,
    billTo: pi.billTo,
    milestoneId: pi.milestoneId,
    milestoneName: pi.milestoneName,
    milestonePercent: pi.milestonePercent,
    currency: pi.currency,
    paymentTermName: pi.paymentTermName,
    amount: pi.taxableAmount,
    taxPercent: pi.taxPercent,
    taxAmount: pi.taxAmount,
    total: pi.total,
    invoiceDate: dto.invoiceDate,
    dueDate: dto.dueDate,
    description: dto.description,
    attachment: dto.attachment,
  };
}

const describe = (inv) => `${inv.code} for ${inv.milestoneName} (${inv.milestonePercent}%)`;

export const salesInvoiceService = {
  async list(query) {
    const data = await loadSalesData();
    const rows = filterDocuments(data.invoices, query, { dateField: 'invoiceDate', searchFields: SEARCH_FIELDS })
      .map((inv) => presentSalesInvoice(inv, data))
      .filter((inv) => !query.status || inv.status === query.status || inv.paymentStatus === query.status);
    const issued = rows.filter(isIssued);
    const summary = {
      total: rows.length,
      invoiced: sumBy(issued, (i) => i.total),
      tax: sumBy(issued, (i) => i.taxAmount),
      paid: sumBy(issued, (i) => i.paidAmount),
      outstanding: sumBy(issued, (i) => i.outstandingAmount),
    };
    return { ...paginate(rows, query), summary };
  },

  async getRecord(id) {
    const invoice = await repo.findById(id);
    if (!invoice) throw new NotFoundError('Sales invoice');
    return invoice;
  },

  async getById(id) {
    const [invoice, data] = await Promise.all([this.getRecord(id), loadSalesData()]);
    return presentSalesInvoice(invoice, data, { full: true });
  },

  async create(dto) {
    const data = await loadSalesData();
    const created = await repo.create({
      code: nextDocNumber(data.invoices, 'INV', new Date(dto.invoiceDate)),
      ...fieldsFromPi(dto, data),
      status: DOC_STATUS.DRAFT,
      sentAt: null,
    });
    return dto.action === 'submit' ? this.submit(created.id) : this.getById(created.id);
  },

  async update(id, dto) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft invoices can be edited.');
    const data = await loadSalesData();
    await repo.update(id, fieldsFromPi(dto, data, id));
    return dto.action === 'submit' ? this.submit(id) : this.getById(id);
  },

  async submit(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft invoices can be submitted.');
    await repo.update(id, { status: DOC_STATUS.SUBMITTED });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${describe(record)} issued`);
    await salesOrderService.syncClosure(record.poId);
    return this.getById(id);
  },

  /** Marks the invoice as sent to the customer (email delivery is outside this app). */
  async send(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.SUBMITTED, 'Submit the invoice before sending it.');
    await repo.update(id, { status: DOC_STATUS.SENT, sentAt: new Date().toISOString() });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} sent to ${record.customerName}`);
    return this.getById(id);
  },

  async cancel(id) {
    const record = await this.getRecord(id);
    ensure(isIssued(record), 'Only issued invoices can be cancelled.');
    await repo.update(id, { status: DOC_STATUS.CANCELLED });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} cancelled`);
    await salesOrderService.syncClosure(record.poId);
    return this.getById(id);
  },

  async remove(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft invoices can be deleted.');
    await repo.remove(id);
  },
};
