import { request } from './httpClient';

export const reminderApi = {
  list: () => request('/invoice-reminders'),
};
