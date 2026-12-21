import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listAllApplications } from '../api/applications.js';
import { createReminder, deleteReminder, listAllReminders, updateReminder } from '../api/reminders.js';
import { Button } from '../components/ui/button.jsx';
import { ConfirmDialog, Dialog } from '../components/ui/dialog.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/states.jsx';
import { Input, Label, Select, Textarea } from '../components/ui/input.jsx';
import { formatDateTime, getErrorMessage, toDateTimeLocalValue } from '../lib/utils.js';

const emptyForm = {
  title: '',
  description: '',
  dueAt: '',
  applicationId: '',
};

export function RemindersPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const remindersQuery = useQuery({
    queryKey: ['reminders', status],
    queryFn: () => listAllReminders({ status }),
  });
  const applicationsQuery = useQuery({
    queryKey: ['applications', 'options'],
    queryFn: () => listAllApplications(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['reminders'] });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? updateReminder(editing.id, payload) : createReminder(payload)),
    onSuccess: () => {
      invalidate();
      setFormOpen(false);
      setEditing(null);
      toast.success(editing ? 'Reminder updated' : 'Reminder created');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const completeMutation = useMutation({
    mutationFn: (reminder) => updateReminder(reminder.id, { completed: !reminder.completed }),
    onSuccess: () => {
      invalidate();
      toast.success('Reminder updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteReminder,
    onSuccess: () => {
      invalidate();
      setPendingDelete(null);
      toast.success('Reminder deleted');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const reminders = remindersQuery.data?.reminders || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reminders</h1>
          <p className="text-sm text-slate-500">In-app follow-ups for deadlines, interviews and recruiter outreach.</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setForm(emptyForm);
            setFormOpen(true);
          }}
        >
          Add reminder
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'upcoming', 'overdue', 'completed'].map((value) => (
          <Button key={value} variant={status === value ? 'primary' : 'secondary'} onClick={() => setStatus(value)}>
            {value[0].toUpperCase() + value.slice(1)}
          </Button>
        ))}
      </div>

      {remindersQuery.isLoading ? <Skeleton className="h-40" /> : null}
      {remindersQuery.isError ? <ErrorState message={getErrorMessage(remindersQuery.error)} onRetry={remindersQuery.refetch} /> : null}
      {applicationsQuery.isError ? (
        <ErrorState message={getErrorMessage(applicationsQuery.error)} onRetry={applicationsQuery.refetch} />
      ) : null}
      {!remindersQuery.isLoading && !remindersQuery.isError && reminders.length === 0 ? (
        <EmptyState title="No reminders in this view" description="Create a reminder to keep follow-ups visible." />
      ) : null}

      <div className="space-y-3">
        {reminders.map((reminder) => (
          <article key={reminder.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-semibold">{reminder.title}</h2>
                <p className="text-sm text-slate-500">{reminder.description}</p>
                <p className="mt-2 text-sm">
                  Due {formatDateTime(reminder.dueAt)}
                  {reminder.overdue ? <span className="ml-2 text-rose-600">Overdue</span> : null}
                  {reminder.completed ? <span className="ml-2 text-emerald-600">Completed</span> : null}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => completeMutation.mutate(reminder)}>
                  {reminder.completed ? 'Mark incomplete' : 'Mark complete'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditing(reminder);
                    setForm({
                      title: reminder.title,
                      description: reminder.description || '',
                      dueAt: toDateTimeLocalValue(reminder.dueAt),
                      applicationId: reminder.applicationId || '',
                    });
                    setFormOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setPendingDelete(reminder)}>
                  Delete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={formOpen} title={editing ? 'Edit reminder' : 'Add reminder'} onClose={() => setFormOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate({
              title: form.title,
              description: form.description,
              dueAt: new Date(form.dueAt).toISOString(),
              applicationId: form.applicationId || null,
            });
          }}
        >
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          </div>
          <div>
            <Label htmlFor="dueAt">Due date and time</Label>
            <Input id="dueAt" type="datetime-local" value={form.dueAt} onChange={(event) => setForm({ ...form, dueAt: event.target.value })} required />
          </div>
          <div>
            <Label htmlFor="applicationId">Related application</Label>
            <Select id="applicationId" value={form.applicationId} onChange={(event) => setForm({ ...form, applicationId: event.target.value })}>
              <option value="">None</option>
              {(applicationsQuery.data?.applications || []).map((application) => (
                <option key={application.id} value={application.id}>
                  {application.company} — {application.jobTitle}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save reminder</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete reminder"
        description="This reminder will be permanently removed."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(pendingDelete.id)}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
