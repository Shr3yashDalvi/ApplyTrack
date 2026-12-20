import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getApplicationTrends,
  getOverview,
  getSourceDistribution,
  getStatusDistribution,
} from '../services/analyticsService.js';

export const overview = asyncHandler(async (req, res) => {
  const data = await getOverview(req.userId);
  return sendSuccess(res, { data, message: 'Analytics overview retrieved' });
});

export const statusDistribution = asyncHandler(async (req, res) => {
  const data = await getStatusDistribution(req.userId);
  return sendSuccess(res, { data: { distribution: data }, message: 'Status distribution retrieved' });
});

export const applicationTrends = asyncHandler(async (req, res) => {
  const data = await getApplicationTrends(req.userId);
  return sendSuccess(res, { data: { trends: data }, message: 'Application trends retrieved' });
});

export const sourceDistribution = asyncHandler(async (req, res) => {
  const data = await getSourceDistribution(req.userId);
  return sendSuccess(res, { data: { distribution: data }, message: 'Source distribution retrieved' });
});
