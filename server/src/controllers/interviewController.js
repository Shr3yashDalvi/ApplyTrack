import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createInterview,
  deleteInterview,
  getInterview,
  listInterviews,
  updateInterview,
} from '../services/interviewService.js';

export const list = asyncHandler(async (req, res) => {
  const data = await listInterviews(req.userId, req.validated.query);
  return sendSuccess(res, { data, message: 'Interviews retrieved' });
});

export const create = asyncHandler(async (req, res) => {
  const interview = await createInterview(req.userId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    data: { interview },
    message: 'Interview scheduled',
  });
});

export const getById = asyncHandler(async (req, res) => {
  const interview = await getInterview(req.userId, req.params.id);
  return sendSuccess(res, { data: { interview }, message: 'Interview retrieved' });
});

export const update = asyncHandler(async (req, res) => {
  const interview = await updateInterview(req.userId, req.params.id, req.body);
  return sendSuccess(res, { data: { interview }, message: 'Interview updated' });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteInterview(req.userId, req.params.id);
  return res.status(204).send();
});
