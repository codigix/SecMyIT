import { sendSuccess } from '../../common/utils/response.js';
import { reminderService } from './reminders.service.js';

export const reminderController = {
  list: async (_req, res) => sendSuccess(res, await reminderService.list()),
};
