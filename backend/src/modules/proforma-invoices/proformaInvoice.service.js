import { NotFoundError, ValidationError, ensure } from '../../common/errors/AppError.js';
import { nextDocNumber } from '../../common/utils/documentNumber.js';
import { filterDocuments, paginate } from '../../common/utils/listQuery.js';
import { round2, sumBy } from '../../common/utils/money.js';
import { toBillTo } from '../customers/customer.model.js';
import { customerService } from '../customers/customer.service.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';
import { purchaseOrderService } from '../purchase-orders/po.service.js';
import { DOC_STATUS, isActive } from '../sales-workflow/workflow.constants.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { presentProformaInvoice } from './proformaInvoice.presenter.js';
import { proformaInvoiceRepository as repo } from './proformaInvoice.repository.js';

const SEARCH_FIELDS = ['code', 'poCode', 'customerPoNumber', 'soCode', 'customerName', 'milestoneName', 'engagementName'];
const EVENT = 'Proforma Invoice';

/** Auto-fills customer, order and milestone amounts; one live PI per milestone. */
async function fieldsFromMilestone(dto, data, selfId = null) {
  const po = data.pos.find((p) => p.id === dto.poId);
  if (!po) throw new ValidationError({ poId: 'Customer PO not found' });
  // A registered (submitted) PO is billed directly — no sales order step.
  if (po.status !== PO_STATUS.SUBMITTED) throw new ValidationError({ poId: 'Only a submitted (registered) customer PO can be billed' });
  // Older POs may still have a sales order: keep the link on the PI when there is one.
  const so = data.orders.find((o) => o.poId === po.id && isActive(o)) || null;
  const milestone = po.milestones.find((m) => m.id === dto.milestoneId);
  if (!milestone) throw new ValidationError({ milestoneId: 'Select a pending milestone' });
  const existing = data.pis.find((p) => p.milestoneId === milestone.id && isActive(p) && p.id !== selfId);
  if (existing) throw new ValidationError({ milestoneId: `${existing.code} is already raised for this milestone` });

  const customer = await customerService.getById(po.customerId);
  const { taxableAmount, taxAmount, amount } = milestone;
  return {
    poId: po.id,
    poCode: po.code,
    customerPoNumber: po.customerPoNumber,
    salesOrderId: so?.id || null,
    soCode: so?.code || null,
    customerId: po.customerId,
    customerName: po.customerName,
    engagementName: po.engagementName,
    engagementType: po.engagementType,
    sacCodes: [...new Set(po.items.map((i) => i.sac).filter(Boolean))].join(', '),
    serviceLines: po.items.map((i) => (i.oem ? `${i.description} (${i.oem})` : i.description)),
    billTo: toBillTo(customer),
    currency: po.currency,
    paymentTermName: po.paymentTermName,
    milestoneId: milestone.id,
    milestoneName: milestone.name,
    milestonePercent: milestone.percent,
    taxableAmount,
    taxAmount,
    taxPercent: taxableAmount > 0 ? round2((taxAmount / taxableAmount) * 100) : 0,
    total: amount,
    piDate: dto.piDate,
    dueDate: dto.dueDate,
    terms: dto.terms,
    notes: dto.notes,
  };
}

const describe = (pi) => `${pi.code} for ${pi.milestoneName} (${pi.milestonePercent}%)`;

export const proformaInvoiceService = {
  async list(query) {
    const data = await loadSalesData();
    const rows = filterDocuments(data.pis, query, { dateField: 'piDate', searchFields: SEARCH_FIELDS })
      .map((pi) => presentProformaInvoice(pi, data))
      .filter((pi) => !query.status || pi.status === query.status || pi.paymentStatus === query.status);
    const issued = rows.filter((pi) => isActive(pi) && pi.status !== DOC_STATUS.DRAFT);
    const summary = {
      total: rows.length,
      billed: sumBy(issued, (pi) => pi.total),
      received: sumBy(issued, (pi) => pi.receivedAmount),
      pending: sumBy(issued, (pi) => pi.balanceAmount),
      drafts: rows.filter((pi) => pi.status === DOC_STATUS.DRAFT).length,
    };
    return { ...paginate(rows, query), summary };
  },

  async getRecord(id) {
    const pi = await repo.findById(id);
    if (!pi) throw new NotFoundError('Proforma invoice');
    return pi;
  },

  async getById(id) {
    const [pi, data] = await Promise.all([this.getRecord(id), loadSalesData()]);
    return presentProformaInvoice(pi, data);
  },

  async create(dto) {
    const data = await loadSalesData();
    const status = dto.action === 'submit' ? DOC_STATUS.SUBMITTED : DOC_STATUS.DRAFT;
    const created = await repo.create({
      code: nextDocNumber(data.pis, 'PI', new Date(dto.piDate)),
      ...(await fieldsFromMilestone(dto, data)),
      status,
      sentAt: null,
    });
    await purchaseOrderService.addEvent(created.poId, EVENT, `${describe(created)} ${status === DOC_STATUS.DRAFT ? 'drafted' : 'raised'}`);
    return this.getById(created.id);
  },

  async update(id, dto) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft proforma invoices can be edited.');
    const data = await loadSalesData();
    const submitting = dto.action === 'submit';
    await repo.update(id, {
      ...(await fieldsFromMilestone(dto, data, id)),
      status: submitting ? DOC_STATUS.SUBMITTED : DOC_STATUS.DRAFT,
    });
    if (submitting) await purchaseOrderService.addEvent(record.poId, EVENT, `${describe(record)} raised`);
    return this.getById(id);
  },

  async submit(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft proforma invoices can be submitted.');
    await repo.update(id, { status: DOC_STATUS.SUBMITTED });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${describe(record)} raised`);
    return this.getById(id);
  },

  /** Marks the PI as sent to the customer (email delivery is outside this app). */
  async send(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.SUBMITTED, 'Submit the proforma invoice before sending it.');
    await repo.update(id, { status: DOC_STATUS.SENT, sentAt: new Date().toISOString() });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} sent to ${record.customerName}`);
    return this.getById(id);
  },

  async cancel(id) {
    const current = await this.getById(id);
    ensure(current.permissions.canCancel, 'A proforma invoice with payments or a sales invoice cannot be cancelled.');
    await repo.update(id, { status: DOC_STATUS.CANCELLED });
    await purchaseOrderService.addEvent(current.poId, EVENT, `${current.code} cancelled`);
    return this.getById(id);
  },

  async remove(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft proforma invoices can be deleted.');
    await repo.remove(id);
  },
};
