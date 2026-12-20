import api from './client.js';

export async function getOverview() {
  const response = await api.get('/api/v1/analytics/overview');
  return response.data.data;
}

export async function getStatusDistribution() {
  const response = await api.get('/api/v1/analytics/status-distribution');
  return response.data.data.distribution;
}

export async function getApplicationTrends() {
  const response = await api.get('/api/v1/analytics/application-trends');
  return response.data.data.trends;
}

export async function getSourceDistribution() {
  const response = await api.get('/api/v1/analytics/source-distribution');
  return response.data.data.distribution;
}
