import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOverview } from '../api/analytics.js';
import { listInterviews } from '../api/interviews.js';
import { listReminders } from '../api/reminders.js';
import { listApplications } from '../api/applications.js';
import { Card } from '../components/ui/card.jsx';
import { ErrorState, Skeleton } from '../components/ui/states.jsx';
import { formatDate, formatDateTime, getErrorMessage } from '../lib/utils.js';

const METRICS = [
  ['totalApplications', 'Total applications'],
  ['applicationsSubmitted', 'Submitted'],
  ['activeApplications', 'Active'],
  ['upcomingInterviews', 'Upcoming interviews'],
  ['offersReceived', 'Offers'],
  ['rejections', 'Rejections'],
  ['acceptedOffers', 'Accepted'],
  ['upcomingDeadlines', 'Upcoming deadlines'],
];

export function DashboardPage() {
  const overviewQuery = useQuery({ queryKey: ['analytics', 'overview'], queryFn: getOverview });
  const interviewsQuery = useQuery({
    queryKey: ['interviews', 'upcoming', 'dashboard'],
    queryFn: () => listInterviews({ timeframe: 'upcoming', limit: 5 }),
  });
  const remindersQuery = useQuery({
    queryKey: ['reminders', 'upcoming', 'dashboard'],
    queryFn: () => listReminders({ status: 'upcoming', limit: 5 }),
  });
  const deadlinesQuery = useQuery({
    queryKey: ['applications', 'deadlines'],
    queryFn: () => listApplications({ sort: 'deadline', limit: 50 }),
  });

  if (overviewQuery.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} />
        ))}
      </div>
    );
  }

  if (overviewQuery.isError) {
    return <ErrorState message={getErrorMessage(overviewQuery.error)} onRetry={overviewQuery.refetch} />;
  }

  const overview = overviewQuery.data;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const upcomingDeadlines = (deadlinesQuery.data?.applications || []).filter((application) => {
    if (!application.deadline) return false;
    if (['Rejected', 'Withdrawn', 'Accepted'].includes(application.status)) return false;
    return new Date(application.deadline) >= today;
  }).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-slate-500">Live metrics from your applications, interviews and reminders.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {METRICS.map(([key, label]) => (
          <Card key={key}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{overview[key]}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-500">Interview conversion rate</p>
          <p className="mt-2 text-3xl font-semibold">{overview.interviewConversionRate}%</p>
          <p className="mt-2 text-sm text-slate-500">{overview.metrics.interviewConversion.definition}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Offer conversion rate</p>
          <p className="mt-2 text-3xl font-semibold">{overview.offerConversionRate}%</p>
          <p className="mt-2 text-sm text-slate-500">{overview.metrics.offerConversion.definition}</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Upcoming interviews</h2>
            <Link className="text-sm text-brand-600" to="/interviews">
              View all
            </Link>
          </div>
          {interviewsQuery.isError ? (
            <ErrorState message={getErrorMessage(interviewsQuery.error)} onRetry={interviewsQuery.refetch} />
          ) : (
            <ul className="space-y-3 text-sm">
              {(interviewsQuery.data?.interviews || []).map((interview) => (
                <li key={interview.id}>
                  <p className="font-medium">{interview.application?.company}</p>
                  <p className="text-slate-500">{formatDateTime(interview.scheduledAt)}</p>
                </li>
              ))}
              {!interviewsQuery.isLoading && (interviewsQuery.data?.interviews || []).length === 0 ? (
                <li className="text-slate-500">No upcoming interviews.</li>
              ) : null}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Upcoming deadlines</h2>
            <Link className="text-sm text-brand-600" to="/applications?sort=deadline">
              View all
            </Link>
          </div>
          {deadlinesQuery.isError ? (
            <ErrorState message={getErrorMessage(deadlinesQuery.error)} onRetry={deadlinesQuery.refetch} />
          ) : (
            <ul className="space-y-3 text-sm">
              {upcomingDeadlines.map((application) => (
                <li key={application.id}>
                  <p className="font-medium">{application.company}</p>
                  <p className="text-slate-500">{formatDate(application.deadline)}</p>
                </li>
              ))}
              {!deadlinesQuery.isLoading && upcomingDeadlines.length === 0 ? (
                <li className="text-slate-500">No upcoming deadlines.</li>
              ) : null}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Upcoming reminders</h2>
            <Link className="text-sm text-brand-600" to="/reminders">
              View all
            </Link>
          </div>
          {remindersQuery.isError ? (
            <ErrorState message={getErrorMessage(remindersQuery.error)} onRetry={remindersQuery.refetch} />
          ) : (
            <ul className="space-y-3 text-sm">
              {(remindersQuery.data?.reminders || []).map((reminder) => (
                <li key={reminder.id}>
                  <p className="font-medium">{reminder.title}</p>
                  <p className="text-slate-500">{formatDateTime(reminder.dueAt)}</p>
                </li>
              ))}
              {!remindersQuery.isLoading && (remindersQuery.data?.reminders || []).length === 0 ? (
                <li className="text-slate-500">No upcoming reminders.</li>
              ) : null}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
