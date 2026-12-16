import { useAsync } from './useAsync';

/**
 * Loads up to 100 documents to feed a form's select boxes.
 * `deps` lets a form refetch when, for example, it opens for another record.
 */
export function useOptions(api, params = {}, deps = []) {
  const result = useAsync(() => api.list({ limit: 100, ...params }), deps);
  return { items: result.data || [], loading: result.loading };
}
