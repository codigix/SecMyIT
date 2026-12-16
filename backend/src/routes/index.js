import { Router } from 'express';
import bankAccountRoutes from '../modules/bank-accounts/bankAccount.routes.js';
import customerRoutes from '../modules/customers/customer.routes.js';
import dashboardRoutes from '../modules/dashboard/dashboard.routes.js';
import paymentReceivedRoutes from '../modules/payments-received/paymentReceived.routes.js';
import paymentTermRoutes from '../modules/payment-terms/paymentTerm.routes.js';
import proformaInvoiceRoutes from '../modules/proforma-invoices/proformaInvoice.routes.js';
import purchaseOrderRoutes from '../modules/purchase-orders/po.routes.js';
import salesInvoiceRoutes from '../modules/sales-invoices/salesInvoice.routes.js';
import salesOrderRoutes from '../modules/sales-orders/salesOrder.routes.js';
import reminderRoutes from '../modules/sales-workflow/reminders.routes.js';
import serviceCatalogueRoutes from '../modules/service-catalogue/serviceCatalogue.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
router.use('/dashboard', dashboardRoutes);

// Master data
router.use('/customers', customerRoutes);
router.use('/payment-terms', paymentTermRoutes);
router.use('/bank-accounts', bankAccountRoutes);
router.use('/services', serviceCatalogueRoutes);

// Sales workflow: Customer PO → Sales Order → Proforma → Payment → Sales Invoice
router.use('/purchase-orders', purchaseOrderRoutes);
router.use('/sales-orders', salesOrderRoutes);
router.use('/proforma-invoices', proformaInvoiceRoutes);
router.use('/payments-received', paymentReceivedRoutes);
router.use('/sales-invoices', salesInvoiceRoutes);
router.use('/invoice-reminders', reminderRoutes);

export default router;
