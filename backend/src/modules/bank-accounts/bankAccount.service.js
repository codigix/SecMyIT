import { NotFoundError } from '../../common/errors/AppError.js';
import { bankAccountRepository } from './bankAccount.repository.js';

export const bankAccountService = {
  list: () => bankAccountRepository.findAll(),

  async getById(id) {
    const account = await bankAccountRepository.findById(id);
    if (!account) throw new NotFoundError('Bank account');
    return account;
  },
};
