import { SALES_PATHS } from '../sales-shared/constants';

/** Where each dashboard tile / workflow step leads. */
export const DASH_PATHS = {
  ...SALES_PATHS,
  purchase: '/purchases/invoices',
  banks: '/bank-accounts',
  customers: '/customers',
};
