import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getApplicationTrends,
  getOverview,
  getSourceDistribution,
  getStatusDistribution,
} from '../api/analytics.js';
import { Card } from '../components/ui/card.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/states.jsx';
import { getErrorMessage } from '../lib/utils.js';

const COLORS = ['#4f46e5', '#0ea5e9', '#f59e0b', '#10b981', '#f43f5e', '#64748b', '#14b8a6', '#8b5cf6'];

export function AnalyticsPage() {
  const overviewQuery = useQuery({ queryKey: ['analytics', 'overview'], queryFn: getOverview });
  const statusQuery = useQuery({ queryKey: ['analytics', 'status'], queryFn: getStatusDistribution });
  const trendsQuery = useQuery({ queryKey: ['analytics', 'trends'], queryFn: getApplicationTrends });
  const sourceQuery = useQuery({ queryKey: ['analytics', 'source'], queryFn: getSourceDistribution });

  if (overviewQuery.isLoading || statusQuery.isLoading || trendsQuery.isLoading || sourceQuery.isLoading) {
    return <Skeleton className="h-80" />;
  }

  const error = overviewQuery.error || statusQuery.error || trendsQuery.error || sourceQuery.error;
  if (error) {
    return <ErrorState message={getErrorMessage(error)} />;
  }

  const overview = overviewQuery.data;
  const statusData = statusQuery.data || [];
  const trendData = trendsQuery.data || [];
  const sourceData = sourceQuery.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-slate-500">Charts and conversion rates calculated from your saved applications.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-500">Interview conversion</p>
          <p className="mt-2 text-3xl font-semibold">{overview.interviewConversionRate}%</p>
          <p className="mt-2 text-sm text-slate-500">
            {overview.metrics.interviewConversion.numerator} / {overview.metrics.interviewConversion.denominator} submitted
            applications
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Offer conversion</p>
          <p className="mt-2 text-3xl font-semibold">{overview.offerConversionRate}%</p>
          <p className="mt-2 text-sm text-slate-500">
            {overview.metrics.offerConversion.numerator} / {overview.metrics.offerConversion.denominator} submitted
            applications
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-semibold">Application status distribution</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">Applications over time</h2>
          {trendData.length === 0 ? (
            <EmptyState title="No trend data yet" description="Create applications to populate this chart." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#4f46e5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">Application sources</h2>
          {sourceData.length === 0 ? (
            <EmptyState title="No source data yet" description="Add applications with a source to populate this chart." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sourceData} dataKey="count" nameKey="source" outerRadius={90} label>
                    {sourceData.map((entry, index) => (
                      <Cell key={entry.source} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
