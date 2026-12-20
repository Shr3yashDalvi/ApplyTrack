import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, Plus } from 'lucide-react';
import {
  createApplication,
  deleteApplication,
  exportApplications,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../api/applications.js';
import { ApplicationForm } from '../features/applications/ApplicationForm.jsx';
import { Button } from '../components/ui/button.jsx';
import { ConfirmDialog, Dialog } from '../components/ui/dialog.jsx';
import { PriorityBadge, StatusBadge } from '../components/ui/badge.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/states.jsx';
import { Input, Select } from '../components/ui/input.jsx';
import { APPLICATION_STATUSES, JOB_TYPES, PRIORITIES, WORK_MODES } from '../lib/constants.js';
import { formatDate, getErrorMessage } from '../lib/utils.js';

export function ApplicationsPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      jobType: searchParams.get('jobType') || '',
      priority: searchParams.get('priority') || '',
      workMode: searchParams.get('workMode') || '',
      dateFrom: searchParams.get('dateFrom') || '',
      dateTo: searchParams.get('dateTo') || '',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page') || 1),
      limit: 10,
    }),
    [searchParams],
  );

  const query = useQuery({
    queryKey: ['applications', filters],
    queryFn: () =>
      listApplications(
        Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value != null)),
      ),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['applications'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };

  const createMutation = useMutation({
    mutationFn: createApplication,
    onSuccess: (data) => {
      invalidate();
      setFormOpen(false);
      toast.success(data.duplicateWarning ? 'Application saved with a duplicate warning' : 'Application created');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateApplication(id, payload),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      toast.success('Application updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, status),
    onSuccess: () => {
      invalidate();
      toast.success('Status updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteApplication,
    onSuccess: () => {
      invalidate();
      setPendingDelete(null);
      toast.success('Application deleted');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  }

  async function handleExport() {
    try {
      const blob = await exportApplications();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'applytrack-applications.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to export applications'));
    }
  }

  const applications = query.data?.applications || [];
  const pagination = query.data?.pagination;
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.jobType ||
      filters.priority ||
      filters.workMode ||
      filters.dateFrom ||
      filters.dateTo,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Applications</h1>
          <p className="text-sm text-slate-500">Search, filter and manage every role in your pipeline.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add application
          </Button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <Input
          placeholder="Search company or title"
          value={filters.search}
          onChange={(event) => updateFilter('search', event.target.value)}
          aria-label="Search applications"
        />
        <Select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </Select>
        <Select value={filters.jobType} onChange={(event) => updateFilter('jobType', event.target.value)} aria-label="Filter by job type">
          <option value="">All job types</option>
          {JOB_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </Select>
        <Select value={filters.priority} onChange={(event) => updateFilter('priority', event.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          {PRIORITIES.map((priority) => (
            <option key={priority}>{priority}</option>
          ))}
        </Select>
        <Select value={filters.workMode} onChange={(event) => updateFilter('workMode', event.target.value)} aria-label="Filter by work mode">
          <option value="">All work modes</option>
          {WORK_MODES.map((mode) => (
            <option key={mode}>{mode}</option>
          ))}
        </Select>
        <Input type="date" value={filters.dateFrom} onChange={(event) => updateFilter('dateFrom', event.target.value)} aria-label="From date" />
        <Input type="date" value={filters.dateTo} onChange={(event) => updateFilter('dateTo', event.target.value)} aria-label="To date" />
        <Select value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)} aria-label="Sort applications">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="company">Company</option>
          <option value="deadline">Upcoming deadline</option>
        </Select>
      </div>

      {query.isLoading ? (
        <div className="space-y-3">
          <Skeleton />
          <Skeleton />
        </div>
      ) : null}
      {query.isError ? <ErrorState message={getErrorMessage(query.error)} onRetry={query.refetch} /> : null}
      {!query.isLoading && !query.isError && applications.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching applications' : 'No applications yet'}
          description={
            hasActiveFilters
              ? 'Try a different search or filter to see more roles.'
              : 'Add your first role to start tracking progress, deadlines and interviews.'
          }
          action={<Button onClick={() => setFormOpen(true)}>Add application</Button>}
        />
      ) : null}

      {applications.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="min-w-full text-left text-sm max-md:block">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 max-md:hidden">
              <tr>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Deadline</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="max-md:block max-md:space-y-3 max-md:p-3">
              {applications.map((application) => (
                <tr
                  key={application.id}
                  className="border-b border-slate-100 dark:border-slate-800 max-md:block max-md:rounded-xl max-md:border max-md:border-slate-200 max-md:p-3 dark:max-md:border-slate-700"
                >
                  <td className="px-4 py-3 max-md:block max-md:px-0 max-md:py-1">
                    <Link to={`/applications/${application.id}`} className="font-medium text-brand-700 dark:text-brand-100">
                      {application.jobTitle}
                    </Link>
                    <p className="text-slate-500">{application.company}</p>
                  </td>
                  <td className="px-4 py-3 max-md:block max-md:px-0 max-md:py-2">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500 md:hidden">Status</p>
                    <div className="flex flex-col gap-2">
                      <StatusBadge status={application.status} />
                      <Select
                        aria-label={`Update status for ${application.jobTitle}`}
                        value={application.status}
                        onChange={(event) => statusMutation.mutate({ id: application.id, status: event.target.value })}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </Select>
                    </div>
                  </td>
                  <td className="px-4 py-3 max-md:flex max-md:items-center max-md:justify-between max-md:px-0 max-md:py-2">
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500 md:hidden">Priority</span>
                    <PriorityBadge priority={application.priority} />
                  </td>
                  <td className="px-4 py-3 max-md:flex max-md:items-center max-md:justify-between max-md:px-0 max-md:py-2">
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500 md:hidden">Deadline</span>
                    <span>{formatDate(application.deadline)}</span>
                  </td>
                  <td className="px-4 py-3 max-md:block max-md:px-0 max-md:py-2">
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => setEditing(application)}>
                        Edit
                      </Button>
                      <Button variant="danger" onClick={() => setPendingDelete(application)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {pagination ? (
        <div className="flex items-center justify-between text-sm">
          <p>
            Page {pagination.page} of {pagination.totalPages || 1}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={!pagination.hasPreviousPage} onClick={() => updateFilter('page', String(pagination.page - 1))}>
              Previous
            </Button>
            <Button variant="secondary" disabled={!pagination.hasNextPage} onClick={() => updateFilter('page', String(pagination.page + 1))}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={formOpen} title="Add application" onClose={() => setFormOpen(false)}>
        <ApplicationForm submitLabel="Create application" onSubmit={(payload) => createMutation.mutateAsync(payload)} onCancel={() => setFormOpen(false)} />
      </Dialog>
      <Dialog open={Boolean(editing)} title="Edit application" onClose={() => setEditing(null)}>
        {editing ? (
          <ApplicationForm
            initialValues={editing}
            submitLabel="Save changes"
            onSubmit={(payload) => updateMutation.mutateAsync({ id: editing.id, payload })}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Dialog>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete application"
        description={`Delete ${pendingDelete?.jobTitle} at ${pendingDelete?.company}? Linked interviews and reminders will also be removed.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(pendingDelete.id)}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
