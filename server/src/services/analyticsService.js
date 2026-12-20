import {
  ACTIVE_STATUSES,
  APPLICATION_STATUSES,
  INTERVIEW_REACHED_STATUSES,
  OFFER_REACHED_STATUSES,
  SUBMITTED_STATUSES,
} from '../config/constants.js';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { startOfDay } from '../utils/dates.js';

function toObjectId(userId) {
  return userId instanceof mongoose.Types.ObjectId ? userId : new mongoose.Types.ObjectId(userId);
}

function rate(numerator, denominator) {
  if (!denominator) return 0;
  return Number(((numerator / denominator) * 100).toFixed(1));
}

export async function getOverview(userId) {
  const now = new Date();
  // Deadlines are stored at UTC midnight, so a deadline remains upcoming for that UTC calendar day.
  const today = startOfDay(now);

  const [
    totalApplications,
    submittedApplications,
    activeApplications,
    offersReceived,
    rejections,
    acceptedOffers,
    interviewReached,
    offerReached,
    upcomingInterviews,
    upcomingDeadlines,
  ] = await Promise.all([
    Application.countDocuments({ userId }),
    Application.countDocuments({ userId, status: { $in: SUBMITTED_STATUSES } }),
    Application.countDocuments({ userId, status: { $in: ACTIVE_STATUSES } }),
    Application.countDocuments({ userId, status: { $in: ['Offer', 'Accepted'] } }),
    Application.countDocuments({ userId, status: 'Rejected' }),
    Application.countDocuments({ userId, status: 'Accepted' }),
    Application.countDocuments({ userId, status: { $in: INTERVIEW_REACHED_STATUSES } }),
    Application.countDocuments({ userId, status: { $in: OFFER_REACHED_STATUSES } }),
    Interview.countDocuments({
      userId,
      scheduledAt: { $gte: now },
      status: { $in: ['Scheduled', 'Rescheduled'] },
    }),
    Application.countDocuments({
      userId,
      deadline: { $gte: today },
      status: { $nin: ['Rejected', 'Withdrawn', 'Accepted'] },
    }),
  ]);

  return {
    totalApplications,
    applicationsSubmitted: submittedApplications,
    activeApplications,
    upcomingInterviews,
    offersReceived,
    rejections,
    acceptedOffers,
    upcomingDeadlines,
    interviewConversionRate: rate(interviewReached, submittedApplications),
    offerConversionRate: rate(offerReached, submittedApplications),
    metrics: {
      interviewConversion: {
        numerator: interviewReached,
        denominator: submittedApplications,
        definition:
          'Applications currently in Interview, Offer, or Accepted divided by submitted applications. Saved applications are excluded from the denominator.',
      },
      offerConversion: {
        numerator: offerReached,
        denominator: submittedApplications,
        definition:
          'Applications currently in Offer or Accepted divided by submitted applications. Saved applications are excluded from the denominator.',
      },
    },
  };
}

export async function getStatusDistribution(userId) {
  const grouped = await Application.aggregate([
    { $match: { userId: toObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  grouped.forEach((entry) => {
    counts[entry._id] = entry.count;
  });

  return APPLICATION_STATUSES.map((status) => ({
    status,
    count: counts[status],
  }));
}

export async function getApplicationTrends(userId) {
  const grouped = await Application.aggregate([
    { $match: { userId: toObjectId(userId) } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: { $ifNull: ['$applicationDate', '$createdAt'] },
          },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return grouped.map((entry) => ({
    date: entry._id,
    count: entry.count,
  }));
}

export async function getSourceDistribution(userId) {
  const grouped = await Application.aggregate([
    { $match: { userId: toObjectId(userId) } },
    {
      $group: {
        _id: { $ifNull: ['$source', 'Other'] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1, _id: 1 } },
  ]);

  return grouped.map((entry) => ({
    source: entry._id || 'Other',
    count: entry.count,
  }));
}
