import DocumentRoutes from '../sales-shared/components/DocumentRoutes';
import PiDetailPage from './pages/PiDetailPage';
import PiListPage from './pages/PiListPage';

// Mounted at /sales/proforma-invoices/* by app/AppRoutes.jsx.
export default function ProformaInvoiceRoutes() {
  return <DocumentRoutes List={PiListPage} Detail={PiDetailPage} />;
}
