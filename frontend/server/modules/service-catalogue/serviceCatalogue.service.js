import { NotFoundError, ValidationError } from '../../common/errors/AppError.js';
import { pad } from '../../common/utils/validation.js';
import { serviceCatalogueRepository as repo } from './serviceCatalogue.repository.js';

/** SVC-0001, SVC-0002… continuing after the highest SVC number already used. */
const nextCode = (rows) => {
  const max = rows
    .map((r) => Number(/^SVC-(\d+)$/.exec(r.code || '')?.[1]))
    .filter(Number.isFinite)
    .reduce((m, n) => Math.max(m, n), 0);
  return `SVC-${pad(max + 1)}`;
};

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** SecMyIT service catalogue (master data used to fill Customer PO lines). */
export const serviceCatalogueService = {
  async list({ category } = {}) {
    const rows = await repo.findAll();
    return category ? rows.filter((s) => s.category === category) : rows;
  },

  async getById(id) {
    const service = await repo.findById(id);
    if (!service) throw new NotFoundError('Service');
    return service;
  },

  async create(dto) {
    const rows = await repo.findAll();
    if (rows.some((s) => sameName(s.name, dto.name))) throw new ValidationError({ name: 'A service with this name already exists' });
    return repo.create({ code: nextCode(rows), ...dto });
  },

  async update(id, dto) {
    await this.getById(id);
    const rows = await repo.findAll();
    if (rows.some((s) => s.id !== id && sameName(s.name, dto.name))) throw new ValidationError({ name: 'A service with this name already exists' });
    return repo.update(id, dto);
  },

  /** PO lines keep their own copy of the service, so removing it never changes existing POs. */
  async remove(id) {
    await this.getById(id);
    await repo.remove(id);
    return { id };
  },
};
