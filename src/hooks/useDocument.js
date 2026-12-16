import { useAsync } from './useAsync';

/** Loads one document by id. With no id resolves immediately with null. */
export function useDocument(api, id) {
  const result = useAsync(() => (id ? api.get(id) : Promise.resolve({ data: null })), [id]);
  return { doc: result.data, loading: result.loading, error: result.error, reload: result.reload };
}
