import { NotFoundError } from '../../common/errors/AppError.js';
import { paymentTermRepository } from './paymentTerm.repository.js';

export const paymentTermService = {
  list: () => paymentTermRepository.findAll(),

  async getById(id) {
    const term = await paymentTermRepository.findById(id);
    if (!term) throw new NotFoundError('Payment term');
    return term;
  },
};
