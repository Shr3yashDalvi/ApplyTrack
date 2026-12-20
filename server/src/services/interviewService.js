import { Interview } from '../models/Interview.js';
import { AppError, notFound } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { findOwnedApplication } from './applicationService.js';

function serializeInterview(interview) {
  const value = interview.toObject ? interview.toObject() : interview;
  const application = value.applicationId && typeof value.applicationId === 'object' ? value.applicationId : null;

  return {
    ...value,
    id: value._id.toString(),
    userId: value.userId.toString(),
    applicationId: application ? application._id.toString() : value.applicationId.toString(),
    application: application
      ? {
          id: application._id.toString(),
          company: application.company,
          jobTitle: application.jobTitle,
          status: application.status,
        }
      : undefined,
  };
}

async function findOwnedInterview(userId, interviewId) {
  assertValidObjectId(interviewId, 'Interview');
  const interview = await Interview.findOne({ _id: interviewId, userId }).populate(
    'applicationId',
    'company jobTitle status',
  );
  if (!interview) {
    throw notFound('Interview');
  }
  return interview;
}

export async function createInterview(userId, payload) {
  await findOwnedApplication(userId, payload.applicationId);

  if (Number.isNaN(payload.scheduledAt.getTime())) {
    throw new AppError('Invalid interview date', 400, 'INVALID_DATE');
  }

  const interview = await Interview.create({
    ...payload,
    userId,
  });

  const populated = await interview.populate('applicationId', 'company jobTitle status');
  return serializeInterview(populated);
}

export async function listInterviews(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId };
  const now = new Date();

  if (query.applicationId) filter.applicationId = query.applicationId;
  if (query.status) filter.status = query.status;

  if (query.timeframe === 'upcoming') {
    filter.scheduledAt = { $gte: now };
    filter.status = query.status || { $in: ['Scheduled', 'Rescheduled'] };
  } else if (query.timeframe === 'past') {
    filter.$or = [{ scheduledAt: { $lt: now } }, { status: { $in: ['Completed', 'Cancelled'] } }];
  }

  const sort = query.timeframe === 'past' ? { scheduledAt: -1 } : { scheduledAt: 1 };

  const [items, total] = await Promise.all([
    Interview.find(filter).populate('applicationId', 'company jobTitle status').sort(sort).skip(skip).limit(limit),
    Interview.countDocuments(filter),
  ]);

  return {
    interviews: items.map(serializeInterview),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getInterview(userId, interviewId) {
  const interview = await findOwnedInterview(userId, interviewId);
  return serializeInterview(interview);
}

export async function updateInterview(userId, interviewId, payload) {
  const interview = await findOwnedInterview(userId, interviewId);

  if (payload.applicationId) {
    await findOwnedApplication(userId, payload.applicationId);
  }

  Object.assign(interview, payload);
  await interview.save();
  const populated = await interview.populate('applicationId', 'company jobTitle status');
  return serializeInterview(populated);
}

export async function deleteInterview(userId, interviewId) {
  const interview = await findOwnedInterview(userId, interviewId);
  await interview.deleteOne();
}
