import { Reminder } from '../models/Reminder.js';
import { notFound } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { findOwnedApplication } from './applicationService.js';

function serializeReminder(reminder) {
  const value = reminder.toObject ? reminder.toObject() : reminder;
  const application = value.applicationId && typeof value.applicationId === 'object' ? value.applicationId : null;
  const now = new Date();
  const dueAt = new Date(value.dueAt);

  return {
    ...value,
    id: value._id.toString(),
    userId: value.userId.toString(),
    applicationId: application
      ? application._id.toString()
      : value.applicationId
        ? value.applicationId.toString()
        : null,
    application: application
      ? {
          id: application._id.toString(),
          company: application.company,
          jobTitle: application.jobTitle,
        }
      : undefined,
    overdue: !value.completed && dueAt < now,
  };
}

async function findOwnedReminder(userId, reminderId) {
  assertValidObjectId(reminderId, 'Reminder');
  const reminder = await Reminder.findOne({ _id: reminderId, userId }).populate(
    'applicationId',
    'company jobTitle',
  );
  if (!reminder) {
    throw notFound('Reminder');
  }
  return reminder;
}

export async function createReminder(userId, payload) {
  if (payload.applicationId) {
    await findOwnedApplication(userId, payload.applicationId);
  }

  const reminder = await Reminder.create({
    ...payload,
    applicationId: payload.applicationId || null,
    userId,
  });

  const populated = await reminder.populate('applicationId', 'company jobTitle');
  return serializeReminder(populated);
}

export async function listReminders(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId };
  const now = new Date();

  if (query.applicationId) filter.applicationId = query.applicationId;

  if (query.status === 'upcoming') {
    filter.completed = false;
    filter.dueAt = { $gte: now };
  } else if (query.status === 'overdue') {
    filter.completed = false;
    filter.dueAt = { $lt: now };
  } else if (query.status === 'completed') {
    filter.completed = true;
  }

  const [items, total] = await Promise.all([
    Reminder.find(filter).populate('applicationId', 'company jobTitle').sort({ dueAt: 1 }).skip(skip).limit(limit),
    Reminder.countDocuments(filter),
  ]);

  return {
    reminders: items.map(serializeReminder),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function updateReminder(userId, reminderId, payload) {
  const reminder = await findOwnedReminder(userId, reminderId);

  if (payload.applicationId) {
    await findOwnedApplication(userId, payload.applicationId);
  }

  if (payload.completed === true && !reminder.completed) {
    reminder.completed = true;
    reminder.completedAt = new Date();
  } else if (payload.completed === false) {
    reminder.completed = false;
    reminder.completedAt = null;
  }

  if (payload.title !== undefined) reminder.title = payload.title;
  if (payload.description !== undefined) reminder.description = payload.description;
  if (payload.dueAt !== undefined && payload.dueAt !== null) reminder.dueAt = payload.dueAt;
  if (payload.applicationId !== undefined) reminder.applicationId = payload.applicationId;

  await reminder.save();
  const populated = await reminder.populate('applicationId', 'company jobTitle');
  return serializeReminder(populated);
}

export async function deleteReminder(userId, reminderId) {
  const reminder = await findOwnedReminder(userId, reminderId);
  await reminder.deleteOne();
}
