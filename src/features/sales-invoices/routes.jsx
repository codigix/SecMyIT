import DocumentRoutes from '../sales-shared/components/DocumentRoutes';
import InvoiceDetailPage from './pages/InvoiceDetailPage';
import InvoiceListPage from './pages/InvoiceListPage';

// Mounted at /sales/invoices/* by app/AppRoutes.jsx.
export default function SalesInvoiceRoutes() {
  return <DocumentRoutes List={InvoiceListPage} Detail={InvoiceDetailPage} />;
}
