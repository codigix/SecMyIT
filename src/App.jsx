import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './app/AppRoutes';
import { ToastProvider } from './hooks/useToast';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
