import { useAsync } from '../../../hooks/useAsync';
import { dashboardApi } from '../../../services/api/dashboardApi';
import { localToday } from '../utils/dashboardFormat';

/** Account Dashboard payload: every figure as of today. */
export function useDashboard() {
  return useAsync(() => dashboardApi.overview({ today: localToday() }), []);
}
