import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createApplication,
  deleteApplication,
  exportApplicationsCsv,
  findDuplicateApplications,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../services/applicationService.js';

export const list = asyncHandler(async (req, res) => {
  const data = await listApplications(req.userId, req.validated.query);
  return sendSuccess(res, { data, message: 'Applications retrieved' });
});

export const create = asyncHandler(async (req, res) => {
  const data = await createApplication(req.userId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    data,
    message: data.duplicateWarning ? 'Application created with a duplicate warning' : 'Application created',
  });
});

export const checkDuplicates = asyncHandler(async (req, res) => {
  const matches = await findDuplicateApplications(req.userId, req.validated.query);
  return sendSuccess(res, {
    data: {
      duplicate: matches.length > 0,
      matches,
    },
    message: matches.length > 0 ? 'Possible duplicate applications found' : 'No duplicates found',
  });
});

export const exportCsv = asyncHandler(async (req, res) => {
  const csv = await exportApplicationsCsv(req.userId);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="applytrack-applications.csv"');
  return res.status(200).send(csv);
});

export const getById = asyncHandler(async (req, res) => {
  const application = await getApplication(req.userId, req.params.id);
  return sendSuccess(res, { data: { application }, message: 'Application retrieved' });
});

export const update = asyncHandler(async (req, res) => {
  const data = await updateApplication(req.userId, req.params.id, req.body);
  return sendSuccess(res, { data, message: 'Application updated' });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await updateApplicationStatus(req.userId, req.params.id, req.body.status);
  return sendSuccess(res, { data: { application }, message: 'Application status updated' });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteApplication(req.userId, req.params.id);
  return res.status(204).send();
});
