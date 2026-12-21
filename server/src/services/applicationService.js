import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Reminder } from '../models/Reminder.js';
import { notFound } from '../utils/AppError.js';
import { endOfDay, startOfDay } from '../utils/dates.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

const WRITABLE_FIELDS = [
  'company',
  'jobTitle',
  'jobDescription',
  'jobType',
  'workMode',
  'location',
  'jobUrl',
  'source',
  'applicationDate',
  'deadline',
  'expectedSalary',
  'recruiterName',
  'recruiterEmail',
  'priority',
  'status',
  'notes',
];

function pickWritable(payload) {
  return WRITABLE_FIELDS.reduce((accumulator, field) => {
    if (payload[field] !== undefined) {
      accumulator[field] = payload[field];
    }
    return accumulator;
  }, {});
}

function serializeApplication(application) {
  const value = application.toObject ? application.toObject() : application;
  return {
    ...value,
    id: value._id.toString(),
    userId: value.userId ? value.userId.toString() : undefined,
  };
}

function buildSort(sort) {
  switch (sort) {
    case 'oldest':
      return { createdAt: 1 };
    case 'company':
      return { company: 1, createdAt: -1 };
    case 'deadline':
      return { deadline: 1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
}

export async function findOwnedApplication(userId, applicationId) {
  assertValidObjectId(applicationId, 'Application');
  const application = await Application.findOne({ _id: applicationId, userId });
  if (!application) {
    throw notFound('Application');
  }
  return application;
}

export async function findDuplicateApplications(userId, { company, jobTitle, excludeId }) {
  const filter = {
    userId,
    company: new RegExp(`^${escapeRegex(company)}$`, 'i'),
    jobTitle: new RegExp(`^${escapeRegex(jobTitle)}$`, 'i'),
  };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const matches = await Application.find(filter).select('userId company jobTitle status createdAt').limit(5);
  return matches.map(serializeApplication);
}

export async function createApplication(userId, payload) {
  const data = pickWritable(payload);
  const status = data.status || 'Saved';

  const application = await Application.create({
    ...data,
    userId,
    status,
    statusHistory: [
      {
        previousStatus: null,
        newStatus: status,
        changedAt: new Date(),
      },
    ],
  });

  const duplicates = await findDuplicateApplications(userId, {
    company: application.company,
    jobTitle: application.jobTitle,
    excludeId: application._id,
  });

  return {
    application: serializeApplication(application),
    duplicateWarning:
      duplicates.length > 0
        ? {
            message: 'A similar application already exists for this company and job title.',
            matches: duplicates,
          }
        : null,
  };
}

export async function listApplications(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId };

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ company: pattern }, { jobTitle: pattern }];
  }

  if (query.status) filter.status = query.status;
  if (query.jobType) filter.jobType = query.jobType;
  if (query.priority) filter.priority = query.priority;
  if (query.workMode) filter.workMode = query.workMode;

  if (query.dateFrom || query.dateTo) {
    filter.applicationDate = {};
    if (query.dateFrom) filter.applicationDate.$gte = startOfDay(query.dateFrom);
    if (query.dateTo) filter.applicationDate.$lte = endOfDay(query.dateTo);
  }

  const deadlineMatch = {
    ...filter,
    userId: userId instanceof mongoose.Types.ObjectId ? userId : new mongoose.Types.ObjectId(userId),
  };

  const [items, total] = await Promise.all([
    query.sort === 'deadline'
      ? Application.aggregate([
          { $match: deadlineMatch },
          {
            $addFields: {
              deadlineMissing: {
                $cond: [{ $ifNull: ['$deadline', false] }, 0, 1],
              },
            },
          },
          { $sort: { deadlineMissing: 1, deadline: 1, createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
        ])
      : Application.find(filter).sort(buildSort(query.sort)).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);

  return {
    applications: items.map(serializeApplication),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getApplication(userId, applicationId) {
  const application = await findOwnedApplication(userId, applicationId);
  return serializeApplication(application);
}

function appendStatusHistory(application, nextStatus) {
  if (!nextStatus || nextStatus === application.status) {
    return false;
  }

  application.statusHistory.push({
    previousStatus: application.status,
    newStatus: nextStatus,
    changedAt: new Date(),
  });
  application.status = nextStatus;
  return true;
}

export async function updateApplication(userId, applicationId, payload) {
  const application = await findOwnedApplication(userId, applicationId);
  const data = pickWritable(payload);
  const nextStatus = data.status;
  delete data.status;

  Object.assign(application, data);
  appendStatusHistory(application, nextStatus);
  await application.save();

  const duplicates = await findDuplicateApplications(userId, {
    company: application.company,
    jobTitle: application.jobTitle,
    excludeId: application._id,
  });

  return {
    application: serializeApplication(application),
    duplicateWarning:
      duplicates.length > 0
        ? {
            message: 'A similar application already exists for this company and job title.',
            matches: duplicates,
          }
        : null,
  };
}

export async function updateApplicationStatus(userId, applicationId, status) {
  const application = await findOwnedApplication(userId, applicationId);
  const changed = appendStatusHistory(application, status);
  if (changed) {
    await application.save();
  }
  return serializeApplication(application);
}

export async function deleteApplication(userId, applicationId) {
  const application = await findOwnedApplication(userId, applicationId);

  // Delete children first so a failed child deletion cannot remove the parent
  // while leaving interviews or reminders behind. This is sequential, not a
  // MongoDB transaction, so it is not fully atomic under concurrent writes.
  await Interview.deleteMany({ userId, applicationId: application._id });
  await Reminder.deleteMany({ userId, applicationId: application._id });
  await application.deleteOne();
}

export async function exportApplicationsCsv(userId) {
  const applications = await Application.find({ userId }).sort({ createdAt: -1 });
  const headers = [
    'Company',
    'Job Title',
    'Job Type',
    'Work Mode',
    'Location',
    'Source',
    'Status',
    'Priority',
    'Application Date',
    'Deadline',
    'Expected Salary',
    'Recruiter Name',
    'Recruiter Email',
    'Job URL',
    'Notes',
  ];

  const escapeCsv = (value) => {
    let text = value == null ? '' : String(value);
    if (/^[=+\-@]/.test(text)) {
      text = `'${text}`;
    }
    if (/[",\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const rows = applications.map((application) =>
    [
      application.company,
      application.jobTitle,
      application.jobType,
      application.workMode,
      application.location,
      application.source,
      application.status,
      application.priority,
      application.applicationDate ? application.applicationDate.toISOString() : '',
      application.deadline ? application.deadline.toISOString() : '',
      application.expectedSalary ?? '',
      application.recruiterName,
      application.recruiterEmail,
      application.jobUrl,
      application.notes,
    ]
      .map(escapeCsv)
      .join(','),
  );

  return [headers.join(','), ...rows].join('\n');
}

export { serializeApplication };
