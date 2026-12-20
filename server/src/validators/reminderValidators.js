import { z } from 'zod';
import { objectIdSchema, optionalDateSchema, requiredDateSchema } from './common.js';

export const createReminderSchema = z.object({
  applicationId: z.union([objectIdSchema, z.null()]).optional(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional().default(''),
  dueAt: requiredDateSchema,
});

export const updateReminderSchema = z
  .object({
    applicationId: z.union([objectIdSchema, z.null()]).optional(),
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(2000).optional(),
    dueAt: optionalDateSchema,
    completed: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  });

export const reminderIdParamSchema = z.object({
  id: objectIdSchema,
});

export const listRemindersQuerySchema = z.object({
  status: z.enum(['upcoming', 'overdue', 'completed', 'all']).optional().default('all'),
  applicationId: objectIdSchema.optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});
