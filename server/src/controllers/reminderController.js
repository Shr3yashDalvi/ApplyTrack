import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createReminder,
  deleteReminder,
  listReminders,
  updateReminder,
} from '../services/reminderService.js';

export const list = asyncHandler(async (req, res) => {
  const data = await listReminders(req.userId, req.validated.query);
  return sendSuccess(res, { data, message: 'Reminders retrieved' });
});

export const create = asyncHandler(async (req, res) => {
  const reminder = await createReminder(req.userId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    data: { reminder },
    message: 'Reminder created',
  });
});

export const update = asyncHandler(async (req, res) => {
  const reminder = await updateReminder(req.userId, req.params.id, req.body);
  return sendSuccess(res, { data: { reminder }, message: 'Reminder updated' });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteReminder(req.userId, req.params.id);
  return res.status(204).send();
});
