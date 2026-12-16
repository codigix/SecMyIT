import { useState } from 'react';
import { useAsync } from '../../../hooks/useAsync';
import { dashboardApi } from '../../../services/api/dashboardApi';
import { DEFAULT_RANGE_DAYS } from '../constants';
import { rangeForDays } from '../utils/dashboardFormat';

/** Selected period + the dashboard payload for it. */
export function useDashboard() {
  const [days, setDays] = useState(DEFAULT_RANGE_DAYS);
  const result = useAsync(() => dashboardApi.overview(rangeForDays(days)), [days]);

  return {
    days,
    setDays,
    data: result.data,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
  };
}
