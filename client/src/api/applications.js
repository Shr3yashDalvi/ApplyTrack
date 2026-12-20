import api from './client.js';

export async function listApplications(params) {
  const response = await api.get('/api/v1/applications', { params });
  return response.data.data;
}

export async function listAllApplications(params = {}) {
  const limit = 50;
  const firstPage = await listApplications({ ...params, page: 1, limit });
  const applications = [...(firstPage.applications || [])];
  const totalPages = firstPage.pagination?.totalPages || 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await listApplications({ ...params, page, limit });
    applications.push(...(nextPage.applications || []));
  }

  return {
    applications,
    pagination: firstPage.pagination,
  };
}

export async function getApplication(id) {
  const response = await api.get(`/api/v1/applications/${id}`);
  return response.data.data.application;
}

export async function createApplication(payload) {
  const response = await api.post('/api/v1/applications', payload);
  return response.data.data;
}

export async function updateApplication(id, payload) {
  const response = await api.patch(`/api/v1/applications/${id}`, payload);
  return response.data.data;
}

export async function updateApplicationStatus(id, status) {
  const response = await api.patch(`/api/v1/applications/${id}/status`, { status });
  return response.data.data.application;
}

export async function deleteApplication(id) {
  await api.delete(`/api/v1/applications/${id}`);
}

export async function checkDuplicates(params) {
  const response = await api.get('/api/v1/applications/duplicates', { params });
  return response.data.data;
}

export async function exportApplications() {
  const response = await api.get('/api/v1/applications/export', { responseType: 'blob' });
  return response.data;
}
