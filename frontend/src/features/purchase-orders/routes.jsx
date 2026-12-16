import DocumentRoutes from '../sales-shared/components/DocumentRoutes';
import PoDetailPage from './pages/PoDetailPage';
import PoListPage from './pages/PoListPage';

// Mounted at /sales/customer-po/* by app/AppRoutes.jsx.
export default function PurchaseOrderRoutes() {
  return <DocumentRoutes List={PoListPage} Detail={PoDetailPage} />;
}
