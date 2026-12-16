import { proformaInvoiceRepository } from '../proforma-invoices/proformaInvoice.repository.js';
import { paymentReceivedRepository } from '../payments-received/paymentReceived.repository.js';
import { purchaseOrderRepository } from '../purchase-orders/po.repository.js';
import { salesInvoiceRepository } from '../sales-invoices/salesInvoice.repository.js';
import { salesOrderRepository } from '../sales-orders/salesOrder.repository.js';

/**
 * Snapshot of every sales document. The ledger is derived from this on each read,
 * so PO / SO / milestone states can never drift out of sync with the documents.
 */
export async function loadSalesData() {
  const [pos, orders, pis, receipts, invoices] = await Promise.all([
    purchaseOrderRepository.findAll(),
    salesOrderRepository.findAll(),
    proformaInvoiceRepository.findAll(),
    paymentReceivedRepository.findAll(),
    salesInvoiceRepository.findAll(),
  ]);
  return { pos, orders, pis, receipts, invoices };
}
