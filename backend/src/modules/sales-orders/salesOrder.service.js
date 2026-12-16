import { NotFoundError, ValidationError, ensure } from '../../common/errors/AppError.js';
import { todayISO } from '../../common/utils/dates.js';
import { nextDocNumber } from '../../common/utils/documentNumber.js';
import { filterDocuments, paginate } from '../../common/utils/listQuery.js';
import { sumBy } from '../../common/utils/money.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';
import { purchaseOrderService } from '../purchase-orders/po.service.js';
import { buildPoLedger } from '../sales-workflow/billing.ledger.js';
import { DOC_STATUS, isActive } from '../sales-workflow/workflow.constants.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { presentSalesOrder } from './salesOrder.presenter.js';
import { salesOrderRepository as repo } from './salesOrder.repository.js';

const SEARCH_FIELDS = ['code', 'poCode', 'customerPoNumber', 'customerName', 'engagementName'];
const EVENT = 'Sales Order';

/** Copies customer, amount and terms from the PO (auto-fill) and enforces one live SO per PO. */
function fieldsFromPo(dto, data, selfId = null) {
  const po = data.pos.find((p) => p.id === dto.poId);
  if (!po) throw new ValidationError({ poId: 'Customer PO not found' });
  if (po.status !== PO_STATUS.SUBMITTED) throw new ValidationError({ poId: 'Submit the customer PO before creating a sales order' });
  const other = data.orders.find((o) => o.poId === po.id && isActive(o) && o.id !== selfId);
  if (other) throw new ValidationError({ poId: `${other.code} already exists for this PO` });

  return {
    poId: po.id,
    poCode: po.code,
    customerPoNumber: po.customerPoNumber,
    customerId: po.customerId,
    customerName: po.customerName,
    engagementName: po.engagementName,
    engagementType: po.engagementType,
    currency: po.currency,
    paymentTermName: po.paymentTermName,
    orderAmount: po.total,
    orderDate: dto.orderDate,
    expectedDate: dto.expectedDate,
    remarks: dto.remarks,
  };
}

export const salesOrderService = {
  async list(query) {
    const data = await loadSalesData();
    const today = todayISO();
    const rows = filterDocuments(data.orders, query, { dateField: 'orderDate', searchFields: SEARCH_FIELDS })
      .map((so) => presentSalesOrder(so, data, today))
      .filter((so) => !query.status || so.status === query.status);
    const active = rows.filter(isActive);
    const summary = {
      totalOrders: rows.length,
      orderValue: sumBy(active, (so) => so.orderAmount),
      invoiced: sumBy(active, (so) => so.invoicedAmount),
      received: sumBy(active, (so) => so.receivedAmount),
      balance: sumBy(active, (so) => so.balanceAmount),
    };
    return { ...paginate(rows, query), summary };
  },

  async getRecord(id) {
    const so = await repo.findById(id);
    if (!so) throw new NotFoundError('Sales order');
    return so;
  },

  async getById(id) {
    const [so, data] = await Promise.all([this.getRecord(id), loadSalesData()]);
    return presentSalesOrder(so, data, todayISO());
  },

  async create(dto) {
    const data = await loadSalesData();
    const status = dto.action === 'confirm' ? DOC_STATUS.CONFIRMED : DOC_STATUS.DRAFT;
    const created = await repo.create({ code: nextDocNumber(data.orders, 'SO', new Date(dto.orderDate)), ...fieldsFromPo(dto, data), status });
    await purchaseOrderService.addEvent(created.poId, EVENT, `${created.code} ${status === DOC_STATUS.CONFIRMED ? 'created and confirmed' : 'created as draft'}`);
    return this.getById(created.id);
  },

  async update(id, dto) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft sales orders can be edited.');
    const data = await loadSalesData();
    const confirming = dto.action === 'confirm';
    await repo.update(id, { ...fieldsFromPo(dto, data, id), status: confirming ? DOC_STATUS.CONFIRMED : DOC_STATUS.DRAFT });
    if (confirming) await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} confirmed`);
    return this.getById(id);
  },

  async confirm(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft sales orders can be confirmed.');
    await repo.update(id, { status: DOC_STATUS.CONFIRMED });
    await purchaseOrderService.addEvent(record.poId, EVENT, `${record.code} confirmed`);
    return this.getById(id);
  },

  async cancel(id) {
    const current = await this.getById(id);
    ensure(current.permissions.canCancel, 'Cancel the proforma invoices of this order first.');
    await repo.update(id, { status: DOC_STATUS.CANCELLED });
    await purchaseOrderService.addEvent(current.poId, EVENT, `${current.code} cancelled`);
    return this.getById(id);
  },

  async remove(id) {
    const record = await this.getRecord(id);
    ensure(record.status === DOC_STATUS.DRAFT, 'Only draft sales orders can be deleted.');
    await repo.remove(id);
  },

  /**
   * Final step of the workflow: close the order once every milestone is completed,
   * and reopen it if a later cancellation makes a milestone incomplete again.
   */
  async syncClosure(poId) {
    const data = await loadSalesData();
    const po = data.pos.find((p) => p.id === poId);
    const so = data.orders.find((o) => o.poId === poId && [DOC_STATUS.CONFIRMED, DOC_STATUS.CLOSED].includes(o.status));
    if (!po || !so) return;
    const { completed } = buildPoLedger(po, data, todayISO());
    if (completed && so.status === DOC_STATUS.CONFIRMED) {
      await repo.update(so.id, { status: DOC_STATUS.CLOSED, closedAt: new Date().toISOString() });
      await purchaseOrderService.addEvent(poId, PO_STATUS.COMPLETED, `${so.code} closed – all billing milestones completed`);
    } else if (!completed && so.status === DOC_STATUS.CLOSED) {
      await repo.update(so.id, { status: DOC_STATUS.CONFIRMED, closedAt: null });
      await purchaseOrderService.addEvent(poId, PO_STATUS.IN_PROGRESS, `${so.code} reopened – a milestone is no longer complete`);
    }
  },
};
