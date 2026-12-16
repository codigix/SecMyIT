import { useAsync } from '../../../hooks/useAsync';
import { customerApi, paymentTermApi, serviceCatalogueApi } from '../../../services/api/lookupApi';

export function usePoLookups() {
  const customers = useAsync(() => customerApi.list(), []);
  const terms = useAsync(() => paymentTermApi.list(), []);
  const services = useAsync(() => serviceCatalogueApi.list(), []);
  return {
    customers: customers.data || [],
    paymentTerms: terms.data || [],
    services: services.data || [],
    ready: !customers.loading && !terms.loading && !services.loading,
  };
}