import { BaseRepository } from '../../database/BaseRepository.js';

/** Vendor / supplier bills (purchase invoices) with the payments made against them. */
export const purchaseInvoiceRepository = new BaseRepository('purchase-invoices');
