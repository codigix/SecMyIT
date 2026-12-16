import { ConflictError, NotFoundError, ValidationError } from '../../common/errors/AppError.js';
import { todayISO } from '../../common/utils/dates.js';
import { sumBy } from '../../common/utils/money.js';
import { PO_STATUS } from '../purchase-orders/po.constants.js';
import { presentPurchaseOrder } from '../purchase-orders/po.presenter.js';
import { loadSalesData } from '../sales-workflow/workflow.data.js';
import { customerRepository as repo } from './customer.repository.js';

const same = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();

/** Duplicate name / code / GSTIN checks, as field errors. */
function duplicates(rows, dto, id) {
  const others = rows.filter((r) => r.id !== id);
  const errors = {};
  if (others.some((r) => same(r.name, dto.name))) errors.name = 'A customer with this name already exists';
  if (others.some((r) => same(r.code, dto.code))) errors.code = 'This short code is already used';
  if (dto.gstin && others.some((r) => same(r.gstin, dto.gstin))) errors.gstin = 'Another customer has this GSTIN';
  if (Object.keys(errors).length) throw new ValidationError(errors);
}

/** Live business figures per customer from its registered POs. */
function withBusiness(customer, pos) {
  const mine = pos.filter((p) => p.customerId === customer.id && p.status !== PO_STATUS.CANCELLED);
  const registered = mine.filter((p) => p.status !== PO_STATUS.DRAFT);
  return {
    status: 'Active',
    ...customer,
    business: {
      poCount: mine.length,
      poValue: sumBy(registered, (p) => p.total),
      received: sumBy(registered, (p) => p.amountReceived),
      outstanding: sumBy(registered, (p) => p.balanceAmount),
      overdue: sumBy(registered, (p) => p.overdueAmount),
    },
  };
}

async function presentedPos() {
  const data = await loadSalesData();
  const today = todayISO();
  return { data, pos: data.pos.map((po) => presentPurchaseOrder(po, data, today)) };
}

export const customerService = {
  async list() {
    const [all, { pos }] = await Promise.all([repo.findAll(), presentedPos()]);
    return all.map((c) => withBusiness(c, pos)).sort((a, b) => a.name.localeCompare(b.name));
  },

  async getById(id) {
    const customer = await repo.findById(id);
    if (!customer) throw new NotFoundError('Customer');
    const { pos } = await presentedPos();
    return withBusiness(customer, pos);
  },

  async create(dto) {
    duplicates(await repo.findAll(), dto);
    const created = await repo.create(dto);
    return this.getById(created.id);
  },

  /** POs and invoices keep their own copy of the customer, so edits never change issued documents. */
  async update(id, dto) {
    await this.getById(id);
    duplicates(await repo.findAll(), dto, id);
    await repo.update(id, dto);
    return this.getById(id);
  },

  /** Only a customer with no documents can be deleted; otherwise mark it Inactive. */
  async remove(id) {
    await this.getById(id);
    const { data } = await presentedPos();
    const used = [data.pos, data.pis, data.receipts, data.invoices].some((list) => list.some((d) => d.customerId === id));
    if (used) throw new ConflictError('This customer has POs or invoices. Mark it Inactive instead of deleting.');
    await repo.remove(id);
    return { id };
  },
};
