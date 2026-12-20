export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
  'Accepted',
];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const INTERVIEW_TYPES = ['Technical', 'HR', 'Managerial', 'Assessment', 'Other'];
export const INTERVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'];
export const THEMES = ['light', 'dark', 'system'];

export const SUBMITTED_STATUSES = APPLICATION_STATUSES.filter((status) => status !== 'Saved');
export const ACTIVE_STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer'];
export const INTERVIEW_REACHED_STATUSES = ['Interview', 'Offer', 'Accepted'];
export const OFFER_REACHED_STATUSES = ['Offer', 'Accepted'];

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 50;

export const AUTH_COOKIE_NAME = 'applytrack_token';
export const CSRF_COOKIE_NAME = 'applytrack_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

export const BCRYPT_ROUNDS = 12;
