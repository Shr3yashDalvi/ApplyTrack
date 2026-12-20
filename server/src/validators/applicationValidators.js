import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  PRIORITIES,
  WORK_MODES,
} from '../config/constants.js';
import { objectIdSchema, optionalDateSchema, optionalEmailSchema, optionalUrlSchema } from './common.js';

// z.coerce.number() turns '' and null into 0, so blank salaries must be matched first.
const optionalSalarySchema = z
  .union([z.null(), z.literal(''), z.coerce.number().min(0)])
  .optional()
  .transform((value) => (value === '' || value == null ? null : value));

const applicationFields = {
  company: z.string().trim().min(1).max(120),
  jobTitle: z.string().trim().min(1).max(160),
  jobDescription: z.string().trim().max(8000).optional().default(''),
  jobType: z.enum(JOB_TYPES),
  workMode: z.enum(WORK_MODES),
  location: z.string().trim().max(160).optional().default(''),
  jobUrl: optionalUrlSchema.default(''),
  source: z.string().trim().max(80).optional().default('Other'),
  applicationDate: optionalDateSchema,
  deadline: optionalDateSchema,
  expectedSalary: optionalSalarySchema,
  recruiterName: z.string().trim().max(120).optional().default(''),
  recruiterEmail: optionalEmailSchema.default(''),
  priority: z.enum(PRIORITIES).optional().default('Medium'),
  status: z.enum(APPLICATION_STATUSES).optional().default('Saved'),
  notes: z.string().trim().max(4000).optional().default(''),
};

export const createApplicationSchema = z.object(applicationFields).transform((value) => ({
  ...value,
  expectedSalary: value.expectedSalary ?? null,
  recruiterEmail: value.recruiterEmail || '',
}));

export const updateApplicationSchema = z
  .object({
    company: applicationFields.company.optional(),
    jobTitle: applicationFields.jobTitle.optional(),
    jobDescription: z.string().trim().max(8000).optional(),
    jobType: applicationFields.jobType.optional(),
    workMode: applicationFields.workMode.optional(),
    location: z.string().trim().max(160).optional(),
    jobUrl: optionalUrlSchema,
    source: z.string().trim().max(80).optional(),
    applicationDate: optionalDateSchema,
    deadline: optionalDateSchema,
    expectedSalary: optionalSalarySchema,
    recruiterName: z.string().trim().max(120).optional(),
    recruiterEmail: optionalEmailSchema,
    priority: z.enum(PRIORITIES).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    notes: z.string().trim().max(4000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  })
  .transform((value) => {
    const next = { ...value };
    if (next.expectedSalary === '') next.expectedSalary = null;
    return next;
  });

export const updateStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

export const applicationIdParamSchema = z.object({
  id: objectIdSchema,
});

export const listApplicationsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  jobType: z.enum(JOB_TYPES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  workMode: z.enum(WORK_MODES).optional(),
  dateFrom: z.union([z.iso.date(), z.iso.datetime({ offset: true })]).optional(),
  dateTo: z.union([z.iso.date(), z.iso.datetime({ offset: true })]).optional(),
  sort: z.enum(['newest', 'oldest', 'company', 'deadline']).optional().default('newest'),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export const duplicateCheckQuerySchema = z.object({
  company: z.string().trim().min(1).max(120),
  jobTitle: z.string().trim().min(1).max(160),
  excludeId: objectIdSchema.optional(),
});
