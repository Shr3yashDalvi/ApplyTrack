import { z } from 'zod';
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../config/constants.js';
import { objectIdSchema, optionalUrlSchema, requiredDateSchema } from './common.js';

export const createInterviewSchema = z.object({
  applicationId: objectIdSchema,
  scheduledAt: requiredDateSchema,
  round: z.string().trim().min(1).max(80),
  type: z.enum(INTERVIEW_TYPES),
  meetingLink: optionalUrlSchema.default(''),
  location: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(4000).optional().default(''),
  status: z.enum(INTERVIEW_STATUSES).optional().default('Scheduled'),
});

export const updateInterviewSchema = z
  .object({
    applicationId: objectIdSchema.optional(),
    scheduledAt: requiredDateSchema.optional(),
    round: z.string().trim().min(1).max(80).optional(),
    type: z.enum(INTERVIEW_TYPES).optional(),
    meetingLink: optionalUrlSchema,
    location: z.string().trim().max(200).optional(),
    notes: z.string().trim().max(4000).optional(),
    status: z.enum(INTERVIEW_STATUSES).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  });

export const interviewIdParamSchema = z.object({
  id: objectIdSchema,
});

export const listInterviewsQuerySchema = z.object({
  applicationId: objectIdSchema.optional(),
  status: z.enum(INTERVIEW_STATUSES).optional(),
  timeframe: z.enum(['upcoming', 'past', 'all']).optional().default('all'),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});
