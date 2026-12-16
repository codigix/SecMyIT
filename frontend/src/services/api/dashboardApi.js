import { request } from './httpClient';

export const dashboardApi = {
  overview: (params) => request('/dashboard', { params }),
};
