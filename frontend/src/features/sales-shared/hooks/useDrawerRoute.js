import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';

/**
 * URL-driven create/edit drawer for list pages:
 *   <base>/new?…   create (query string pre-selects linked documents)
 *   <base>/:id/edit edit
 * Closing returns to `state.from` (e.g. the detail page) or the list.
 */
export function useDrawerRoute(basePath) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [params] = useSearchParams();
  const isCreate = location.pathname.endsWith('/new');

  return {
    isCreate,
    editId: isCreate ? undefined : id,
    params,
    close: () => navigate(location.state?.from || basePath),
    openCreate: (query = '') => navigate(`${basePath}/new${query}`),
    openEdit: (docId, from) => navigate(`${basePath}/${docId}/edit`, from ? { state: { from } } : undefined),
    openView: (docId) => navigate(`${basePath}/${docId}`),
  };
}
