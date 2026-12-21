import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkDuplicates } from '../../api/applications.js';
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  JOB_TYPES,
  PRIORITIES,
  WORK_MODES,
} from '../../lib/constants.js';
import { toDateInputValue } from '../../lib/utils.js';
import { Button } from '../../components/ui/button.jsx';
import { FieldError, Input, Label, Select, Textarea } from '../../components/ui/input.jsx';
import { applicationFormSchema, toApplicationPayload } from './schema.js';

const emptyValues = {
  company: '',
  jobTitle: '',
  jobDescription: '',
  jobType: 'Internship',
  workMode: 'Remote',
  location: '',
  jobUrl: '',
  source: 'LinkedIn',
  applicationDate: '',
  deadline: '',
  expectedSalary: '',
  recruiterName: '',
  recruiterEmail: '',
  priority: 'Medium',
  status: 'Saved',
  notes: '',
};

export function ApplicationForm({ initialValues, submitLabel, onSubmit, onCancel }) {
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      ...emptyValues,
      ...initialValues,
      applicationDate: toDateInputValue(initialValues?.applicationDate),
      deadline: toDateInputValue(initialValues?.deadline),
      expectedSalary: initialValues?.expectedSalary ?? '',
    },
  });

  const company = useWatch({ control, name: 'company' });
  const jobTitle = useWatch({ control, name: 'jobTitle' });

  useEffect(() => {
    if (!company || !jobTitle) {
      return undefined;
    }

    const timeout = setTimeout(async () => {
      try {
        const result = await checkDuplicates({
          company,
          jobTitle,
          excludeId: initialValues?.id,
        });
        setDuplicateWarning(result.duplicate ? result.matches : null);
      } catch {
        setDuplicateWarning(null);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [company, jobTitle, initialValues?.id]);

  const visibleDuplicateWarning = company && jobTitle ? duplicateWarning : null;

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(toApplicationPayload(values));
      })}
    >
      {visibleDuplicateWarning ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          A similar application already exists for this company and job title. You can still save this if it is a
          different role or a legitimate re-application.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="company">Company</Label>
          <Input
            id="company"
            aria-invalid={Boolean(errors.company)}
            aria-describedby={errors.company ? 'company-error' : undefined}
            {...register('company')}
          />
          <FieldError id="company-error" message={errors.company?.message} />
        </div>
        <div>
          <Label htmlFor="jobTitle">Job title</Label>
          <Input
            id="jobTitle"
            aria-invalid={Boolean(errors.jobTitle)}
            aria-describedby={errors.jobTitle ? 'job-title-error' : undefined}
            {...register('jobTitle')}
          />
          <FieldError id="job-title-error" message={errors.jobTitle?.message} />
        </div>
        <div>
          <Label htmlFor="jobType">Job type</Label>
          <Select id="jobType" {...register('jobType')}>
            {JOB_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="workMode">Work mode</Label>
          <Select id="workMode" {...register('workMode')}>
            {WORK_MODES.map((mode) => (
              <option key={mode}>{mode}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select id="status" {...register('status')}>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Select id="priority" {...register('priority')}>
            {PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register('location')} />
        </div>
        <div>
          <Label htmlFor="source">Application source</Label>
          <Select id="source" {...register('source')}>
            {APPLICATION_SOURCES.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="applicationDate">Application date</Label>
          <Input id="applicationDate" type="date" {...register('applicationDate')} />
        </div>
        <div>
          <Label htmlFor="deadline">Deadline</Label>
          <Input id="deadline" type="date" {...register('deadline')} />
        </div>
        <div>
          <Label htmlFor="jobUrl">Job posting URL</Label>
          <Input
            id="jobUrl"
            aria-invalid={Boolean(errors.jobUrl)}
            aria-describedby={errors.jobUrl ? 'job-url-error' : undefined}
            {...register('jobUrl')}
          />
          <FieldError id="job-url-error" message={errors.jobUrl?.message} />
        </div>
        <div>
          <Label htmlFor="expectedSalary">Expected salary</Label>
          <Input id="expectedSalary" type="number" min="0" {...register('expectedSalary')} />
        </div>
        <div>
          <Label htmlFor="recruiterName">Recruiter name</Label>
          <Input id="recruiterName" {...register('recruiterName')} />
        </div>
        <div>
          <Label htmlFor="recruiterEmail">Recruiter email</Label>
          <Input
            id="recruiterEmail"
            type="email"
            aria-invalid={Boolean(errors.recruiterEmail)}
            aria-describedby={errors.recruiterEmail ? 'recruiter-email-error' : undefined}
            {...register('recruiterEmail')}
          />
          <FieldError id="recruiter-email-error" message={errors.recruiterEmail?.message} />
        </div>
      </div>

      <div>
        <Label htmlFor="jobDescription">Job description</Label>
        <Textarea id="jobDescription" rows={4} {...register('jobDescription')} />
      </div>
      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" rows={3} {...register('notes')} />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
