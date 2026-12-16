import DocumentRoutes from '../sales-shared/components/DocumentRoutes';
import SoDetailPage from './pages/SoDetailPage';
import SoListPage from './pages/SoListPage';

// Mounted at /sales/orders/* by app/AppRoutes.jsx.
export default function SalesOrderRoutes() {
  return <DocumentRoutes List={SoListPage} Detail={SoDetailPage} />;
}
