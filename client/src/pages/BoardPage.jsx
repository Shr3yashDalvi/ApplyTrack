import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listAllApplications, updateApplicationStatus } from '../api/applications.js';
import { PriorityBadge, StatusBadge } from '../components/ui/badge.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/states.jsx';
import { Input, Select } from '../components/ui/input.jsx';
import { APPLICATION_STATUSES } from '../lib/constants.js';
import { getErrorMessage } from '../lib/utils.js';

export function BoardPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('');

  const query = useQuery({
    queryKey: ['applications', 'board', search, priority],
    queryFn: () =>
      listAllApplications({
        search: search || undefined,
        priority: priority || undefined,
        sort: 'newest',
      }),
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Status updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const grouped = useMemo(() => {
    const applications = query.data?.applications || [];
    return APPLICATION_STATUSES.reduce((accumulator, status) => {
      accumulator[status] = applications.filter((application) => application.status === status);
      return accumulator;
    }, {});
  }, [query.data]);

  function handleDrop(status, event) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    if (id) mutation.mutate({ id, status });
  }

  if (query.isLoading) return <Skeleton className="h-80" />;
  if (query.isError) return <ErrorState message={getErrorMessage(query.error)} onRetry={query.refetch} />;

  const applications = query.data?.applications || [];
  const hasFilters = Boolean(search || priority);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Application board</h1>
        <p className="text-sm text-slate-500">Drag cards between columns or use the status menu on each card.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or title" aria-label="Search board" />
        <Select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter board by priority">
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </Select>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No matching applications' : 'No applications on the board'}
          description={
            hasFilters
              ? 'Try a different search or priority filter.'
              : 'Create an application to start tracking status changes.'
          }
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {APPLICATION_STATUSES.map((status) => (
            <section
              key={status}
              className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-900"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(status, event)}
              aria-label={`${status} column`}
            >
              <div className="mb-3 flex items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-xs text-slate-500">{grouped[status].length}</span>
              </div>
              <div className="space-y-3">
                {grouped[status].map((application) => (
                  <article
                    key={application.id}
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData('text/plain', application.id)}
                    className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <Link to={`/applications/${application.id}`} className="font-medium">
                      {application.jobTitle}
                    </Link>
                    <p className="text-sm text-slate-500">{application.company}</p>
                    <div className="mt-2">
                      <PriorityBadge priority={application.priority} />
                    </div>
                    <Select
                      className="mt-3"
                      aria-label={`Move ${application.jobTitle} to another status`}
                      value={application.status}
                      onChange={(event) => mutation.mutate({ id: application.id, status: event.target.value })}
                    >
                      {APPLICATION_STATUSES.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </Select>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
