import { Navigate, Route, Routes } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';
import BankAccountsPage from '../features/bank-accounts/pages/BankAccountsPage';
import CustomersPage from '../features/customers/pages/CustomersPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import PurchaseInvoicesPage from '../features/purchase-invoices/pages/PurchaseInvoicesPage';
import RemindersPage from '../features/invoice-reminders/pages/RemindersPage';
import PaymentReceivedRoutes from '../features/payments-received/routes';
import ProformaInvoiceRoutes from '../features/proforma-invoices/routes';
import PurchaseOrderRoutes from '../features/purchase-orders/routes';
import SalesInvoiceRoutes from '../features/sales-invoices/routes';
import PrintDocumentPage from '../features/sales-shared/pages/PrintDocumentPage';
import ServiceCataloguePage from '../features/service-catalogue/pages/ServiceCataloguePage';
import DataBackupPage from '../features/settings/pages/DataBackupPage';
import AppShell from './AppShell';

/** Each feature owns its sub-routes; register it here with a path prefix. */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Printable documents render without the app shell. */}
      <Route path="print/:type/:id" element={<PrintDocumentPage />} />

      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        <Route path="sales">
          <Route index element={<Navigate to="customer-po" replace />} />
          <Route path="customer-po/*" element={<PurchaseOrderRoutes />} />
          {/* Sales Order step removed: old links go to the PO list. */}
          <Route path="orders/*" element={<Navigate to="/sales/customer-po" replace />} />
          <Route path="proforma-invoices/*" element={<ProformaInvoiceRoutes />} />
          <Route path="payments/*" element={<PaymentReceivedRoutes />} />
          <Route path="invoices/*" element={<SalesInvoiceRoutes />} />
          <Route path="reminders" element={<RemindersPage />} />
        </Route>
        <Route path="purchases">
          <Route index element={<Navigate to="invoices" replace />} />
          <Route path="invoices" element={<PurchaseInvoicesPage />} />
        </Route>
        <Route path="customers" element={<CustomersPage />} />
        <Route path="services" element={<ServiceCataloguePage />} />
        <Route path="bank-accounts" element={<BankAccountsPage />} />
        <Route path="settings" element={<DataBackupPage />} />

        {/* Old address of the PO module. */}
        <Route path="purchase-orders/*" element={<Navigate to="/sales/customer-po" replace />} />

        <Route path="*" element={<EmptyState icon="alert" title="Page not found" message="This page does not exist yet." />} />
      </Route>
    </Routes>
  );
}
