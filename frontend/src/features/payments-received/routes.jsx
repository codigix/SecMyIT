import DocumentRoutes from '../sales-shared/components/DocumentRoutes';
import PaymentDetailPage from './pages/PaymentDetailPage';
import PaymentListPage from './pages/PaymentListPage';

// Mounted at /sales/payments/* by app/AppRoutes.jsx.
export default function PaymentReceivedRoutes() {
  return <DocumentRoutes List={PaymentListPage} Detail={PaymentDetailPage} />;
}
