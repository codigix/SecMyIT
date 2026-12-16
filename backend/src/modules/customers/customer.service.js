import { NotFoundError } from '../../common/errors/AppError.js';
import { customerRepository } from './customer.repository.js';

export const customerService = {
  async list() {
    const all = await customerRepository.findAll();
    return all.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getById(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new NotFoundError('Customer');
    return customer;
  },
};
