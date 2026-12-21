import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listAllApplications } from '../api/applications.js';
import { createInterview, deleteInterview, listAllInterviews, updateInterview } from '../api/interviews.js';
import { Button } from '../components/ui/button.jsx';
import { ConfirmDialog, Dialog } from '../components/ui/dialog.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/states.jsx';
import { Input, Label, Select, Textarea } from '../components/ui/input.jsx';
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../lib/constants.js';
import { formatDateTime, getErrorMessage, toDateTimeLocalValue } from '../lib/utils.js';

const emptyForm = {
  applicationId: '',
  scheduledAt: '',
  round: 'Round 1',
  type: 'Technical',
  meetingLink: '',
  location: '',
  notes: '',
  status: 'Scheduled',
};

export function InterviewsPage() {
  const queryClient = useQueryClient();
  const [timeframe, setTimeframe] = useState('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const interviewsQuery = useQuery({
    queryKey: ['interviews', timeframe],
    queryFn: () => listAllInterviews({ timeframe }),
  });
  const applicationsQuery = useQuery({
    queryKey: ['applications', 'options'],
    queryFn: () => listAllApplications({ sort: 'newest' }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['interviews'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? updateInterview(editing.id, payload) : createInterview(payload)),
    onSuccess: () => {
      invalidate();
      setFormOpen(false);
      setEditing(null);
      toast.success(editing ? 'Interview updated' : 'Interview scheduled');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteInterview,
    onSuccess: () => {
      invalidate();
      setPendingDelete(null);
      toast.success('Interview deleted');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  function openCreate() {
    setEditing(null);
    setForm({
      ...emptyForm,
      applicationId: applicationsQuery.data?.applications?.[0]?.id || '',
    });
    setFormOpen(true);
  }

  function openEdit(interview) {
    setEditing(interview);
    setForm({
      applicationId: interview.applicationId,
      scheduledAt: toDateTimeLocalValue(interview.scheduledAt),
      round: interview.round,
      type: interview.type,
      meetingLink: interview.meetingLink || '',
      location: interview.location || '',
      notes: interview.notes || '',
      status: interview.status,
    });
    setFormOpen(true);
  }

  const interviews = interviewsQuery.data?.interviews || [];
  const applications = applicationsQuery.data?.applications || [];
  const canSchedule = !applicationsQuery.isLoading && !applicationsQuery.isError && applications.length > 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Interviews</h1>
          <p className="text-sm text-slate-500">Schedule rounds and keep preparation notes with each application.</p>
        </div>
        <Button onClick={openCreate} disabled={!canSchedule}>
          Schedule interview
        </Button>
      </div>

      {applicationsQuery.isError ? (
        <ErrorState message={getErrorMessage(applicationsQuery.error)} onRetry={applicationsQuery.refetch} />
      ) : null}
      {!applicationsQuery.isLoading && !applicationsQuery.isError && applications.length === 0 ? (
        <p className="text-sm text-slate-500">Add an application before scheduling an interview.</p>
      ) : null}

      <div className="flex gap-2">
        {['upcoming', 'past', 'all'].map((value) => (
          <Button key={value} variant={timeframe === value ? 'primary' : 'secondary'} onClick={() => setTimeframe(value)}>
            {value[0].toUpperCase() + value.slice(1)}
          </Button>
        ))}
      </div>

      {interviewsQuery.isLoading ? <Skeleton className="h-40" /> : null}
      {interviewsQuery.isError ? <ErrorState message={getErrorMessage(interviewsQuery.error)} onRetry={interviewsQuery.refetch} /> : null}
      {!interviewsQuery.isLoading && !interviewsQuery.isError && interviews.length === 0 ? (
        <EmptyState title="No interviews in this view" description="Schedule an interview and it will appear here." />
      ) : null}

      <div className="space-y-3">
        {interviews.map((interview) => (
          <article key={interview.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-semibold">
                  {interview.round} · {interview.type}
                </h2>
                <p className="text-sm text-slate-500">
                  {interview.application?.company} — {interview.application?.jobTitle}
                </p>
                <p className="mt-2 text-sm">{formatDateTime(interview.scheduledAt)}</p>
                <p className="text-sm text-slate-500">{interview.meetingLink || interview.location || 'No meeting details'}</p>
                <p className="mt-2 text-sm">{interview.notes}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(interview)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setPendingDelete(interview)}>
                  Delete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={formOpen} title={editing ? 'Edit interview' : 'Schedule interview'} onClose={() => setFormOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate({
              ...form,
              scheduledAt: new Date(form.scheduledAt).toISOString(),
            });
          }}
        >
          <div>
            <Label htmlFor="applicationId">Application</Label>
            <Select id="applicationId" value={form.applicationId} onChange={(event) => setForm({ ...form, applicationId: event.target.value })} required>
              <option value="">Select an application</option>
              {applications.map((application) => (
                <option key={application.id} value={application.id}>
                  {application.company} — {application.jobTitle}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="scheduledAt">Date and time</Label>
              <Input id="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} required />
            </div>
            <div>
              <Label htmlFor="round">Round</Label>
              <Input id="round" value={form.round} onChange={(event) => setForm({ ...form, round: event.target.value })} required />
            </div>
            <div>
              <Label htmlFor="type">Type</Label>
              <Select id="type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                {INTERVIEW_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                {INTERVIEW_STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="meetingLink">Meeting link</Label>
              <Input id="meetingLink" value={form.meetingLink} onChange={(event) => setForm({ ...form, meetingLink: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Preparation notes</Label>
            <Textarea id="notes" rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              Save interview
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete interview"
        description="This interview will be removed from your schedule."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(pendingDelete.id)}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
