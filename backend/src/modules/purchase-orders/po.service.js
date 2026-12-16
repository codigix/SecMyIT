import { NotFoundError, ensure } from '../../common/errors/AppError.js';
import { todayISO } from '../../common/utils/dates.js';
import { nextDocNumber } from '../../common/utils/documentNumber.js';
import { filterDocuments, paginate } from '../../common/utils/listQuery.js';
import { sumBy } from '../../common/utils/money.js';
import { clean } from '../../common/utils/validation.js';
import { customerService } from '../customers/customer.service.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { PO_STATUS } from './po.constants.js';
import { DEFAULT_CREDIT_DAYS, buildPurchaseOrder, trackingEvent } from './po.model.js';
import { presentPurchaseOrder } from './po.presenter.js';
import { purchaseOrderRepository as repo } from './po.repository.js';

const SEARCH_FIELDS = ['code', 'customerPoNumber', 'customerName', 'engagementName'];

const resolveLookups = async (dto) => ({
  customer: await customerService.getById(dto.customerId),
});

export const purchaseOrderService = {
  async list(query) {
    const data = await loadSalesData();
    const today = todayISO();
    const rows = filterDocuments(data.pos, query, { dateField: 'poDate', searchFields: SEARCH_FIELDS })
      .map((po) => presentPurchaseOrder(po, data, today))
      .filter((po) => !query.status || po.status === query.status);
    const active = rows.filter((po) => po.status !== PO_STATUS.CANCELLED);
    const summary = {
      totalOrders: rows.length,
      orderValue: sumBy(active, (po) => po.total),
      amountReceived: sumBy(active, (po) => po.amountReceived),
      outstanding: sumBy(active, (po) => po.balanceAmount),
      invoiced: sumBy(active, (po) => po.invoicedAmount),
    };
    return { ...paginate(rows, query), summary };
  },

  async getRecord(id) {
    const po = await repo.findById(id);
    if (!po) throw new NotFoundError('Purchase order');
    return po;
  },

  async getById(id) {
    const [po, data] = await Promise.all([this.getRecord(id), loadSalesData()]);
    return presentPurchaseOrder(po, data, todayISO(), { full: true });
  },

  async create(dto) {
    const lookups = await resolveLookups(dto);
    const all = await repo.findAll();
    const status = dto.action === 'submit' ? PO_STATUS.SUBMITTED : PO_STATUS.DRAFT;
    const created = await repo.create({
      code: nextDocNumber(all, 'PO', new Date(dto.poDate)),
      ...buildPurchaseOrder(dto, lookups),
      status,
      tracking: [trackingEvent(status, status === PO_STATUS.DRAFT ? 'Customer PO saved as draft' : 'Customer PO received and submitted')],
    });
    return this.getById(created.id);
  },

  async update(id, dto) {
    const current = await this.getById(id);
    ensure(current.permissions.canEdit, 'This PO can no longer be edited because billing has started or it is closed.');
    const record = await this.getRecord(id);
    const submitting = dto.action === 'submit' && record.status === PO_STATUS.DRAFT;
    const status = submitting ? PO_STATUS.SUBMITTED : record.status;
    const note = submitting ? 'PO details updated and submitted' : 'PO details edited';
    await repo.update(id, {
      ...buildPurchaseOrder(dto, await resolveLookups(dto)),
      creditDays: record.creditDays ?? DEFAULT_CREDIT_DAYS,
      status,
      tracking: [...record.tracking, trackingEvent(status, note)],
    });
    return this.getById(id);
  },

  async submit(id) {
    const record = await this.getRecord(id);
    ensure(record.status === PO_STATUS.DRAFT, 'Only draft POs can be submitted.');
    ensure(record.attachment, 'Upload the original customer PO PDF (edit the PO) before submitting.');
    await repo.update(id, {
      status: PO_STATUS.SUBMITTED,
      tracking: [...record.tracking, trackingEvent(PO_STATUS.SUBMITTED, 'PO submitted – ready for proforma invoice')],
    });
    return this.getById(id);
  },

  async cancel(id, body) {
    const current = await this.getById(id);
    ensure(current.permissions.canCancel, 'This PO cannot be cancelled once billing has started.');
    const record = await this.getRecord(id);
    await repo.update(id, {
      status: PO_STATUS.CANCELLED,
      tracking: [...record.tracking, trackingEvent(PO_STATUS.CANCELLED, clean(body.note) || 'PO cancelled')],
    });
    return this.getById(id);
  },

  async remove(id) {
    const current = await this.getById(id);
    ensure(current.permissions.canDelete, 'Delete the linked sales order and billing documents first.');
    await repo.remove(id);
  },

  /** Appends a workflow event (SO, PI, payment, invoice…) to the PO timeline. */
  async addEvent(poId, status, note) {
    const record = await repo.findById(poId);
    if (!record) return;
    await repo.update(poId, { tracking: [...record.tracking, trackingEvent(status, note)] });
  },
};
