import { z } from 'zod';
import { APPLICATION_STATUSES, JOB_TYPES, PRIORITIES, WORK_MODES } from '../../lib/constants.js';

export const applicationFormSchema = z.object({
  company: z.string().trim().min(1, 'Company is required'),
  jobTitle: z.string().trim().min(1, 'Job title is required'),
  jobDescription: z.string().optional(),
  jobType: z.enum(JOB_TYPES),
  workMode: z.enum(WORK_MODES),
  location: z.string().optional(),
  jobUrl: z
    .string()
    .trim()
    .refine((value) => !value || /^https?:\/\//i.test(value), 'URL must start with http:// or https://'),
  source: z.string().optional(),
  applicationDate: z.string().optional(),
  deadline: z.string().optional(),
  expectedSalary: z.string().optional(),
  recruiterName: z.string().optional(),
  recruiterEmail: z
    .string()
    .trim()
    .refine((value) => !value || z.email().safeParse(value).success, 'Enter a valid recruiter email'),
  priority: z.enum(PRIORITIES),
  status: z.enum(APPLICATION_STATUSES),
  notes: z.string().optional(),
});

export function toApplicationPayload(values) {
  return {
    ...values,
    expectedSalary:
      values.expectedSalary === '' || values.expectedSalary == null || Number.isNaN(Number(values.expectedSalary))
        ? null
        : Number(values.expectedSalary),
    applicationDate: values.applicationDate || null,
    deadline: values.deadline || null,
  };
}
