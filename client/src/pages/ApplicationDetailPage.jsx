import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { deleteApplication, getApplication, updateApplicationStatus } from '../api/applications.js';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { ConfirmDialog } from '../components/ui/dialog.jsx';
import { PriorityBadge, StatusBadge } from '../components/ui/badge.jsx';
import { ErrorState, Skeleton } from '../components/ui/states.jsx';
import { Select } from '../components/ui/input.jsx';
import { APPLICATION_STATUSES } from '../lib/constants.js';
import { formatDate, formatDateTime, getErrorMessage } from '../lib/utils.js';
import { useState } from 'react';

export function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const query = useQuery({
    queryKey: ['application', id],
    queryFn: () => getApplication(id),
  });

  const statusMutation = useMutation({
    mutationFn: (status) => updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast.success('Status updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteApplication(id),
    onSuccess: () => {
      toast.success('Application deleted');
      navigate('/applications');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (query.isLoading) return <Skeleton className="h-64" />;
  if (query.isError) return <ErrorState message={getErrorMessage(query.error)} onRetry={query.refetch} />;

  const application = query.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <Link to="/applications" className="text-sm text-brand-600">
            Back to applications
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">{application.jobTitle}</h1>
          <p className="text-slate-500">{application.company}</p>
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Update application status"
            value={application.status}
            onChange={(event) => statusMutation.mutate(event.target.value)}
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </Select>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Status</p>
          <div className="mt-2">
            <StatusBadge status={application.status} />
          </div>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Priority</p>
          <div className="mt-2">
            <PriorityBadge priority={application.priority} />
          </div>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Deadline</p>
          <p className="mt-2 font-medium">{formatDate(application.deadline)}</p>
        </Card>
      </div>

      <Card className="grid gap-3 md:grid-cols-2">
        <p><span className="text-slate-500">Job type:</span> {application.jobType}</p>
        <p><span className="text-slate-500">Work mode:</span> {application.workMode}</p>
        <p><span className="text-slate-500">Location:</span> {application.location || '—'}</p>
        <p><span className="text-slate-500">Source:</span> {application.source || '—'}</p>
        <p><span className="text-slate-500">Applied:</span> {formatDate(application.applicationDate)}</p>
        <p><span className="text-slate-500">Salary:</span> {application.expectedSalary == null ? '—' : application.expectedSalary}</p>
        <p><span className="text-slate-500">Recruiter:</span> {application.recruiterName || '—'}</p>
        <p><span className="text-slate-500">Recruiter email:</span> {application.recruiterEmail || '—'}</p>
        <p className="md:col-span-2">
          <span className="text-slate-500">Job URL:</span>{' '}
          {application.jobUrl ? (
            <a className="text-brand-600" href={application.jobUrl} target="_blank" rel="noreferrer">
              {application.jobUrl}
            </a>
          ) : (
            '—'
          )}
        </p>
        <p className="md:col-span-2 whitespace-pre-wrap">{application.jobDescription || 'No job description added.'}</p>
        <p className="md:col-span-2 whitespace-pre-wrap">{application.notes || 'No notes added.'}</p>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Status history</h2>
        <ol className="mt-4 space-y-3">
          {(application.statusHistory || []).map((entry, index) => (
            <li key={`${entry.changedAt}-${index}`} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
              {entry.previousStatus ? `${entry.previousStatus} → ${entry.newStatus}` : `Created as ${entry.newStatus}`}
              <span className="ml-2 text-slate-500">{formatDateTime(entry.changedAt)}</span>
            </li>
          ))}
        </ol>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete application"
        description="This will also delete linked interviews and reminders."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
