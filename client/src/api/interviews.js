import api from './client.js';

export async function listInterviews(params) {
  const response = await api.get('/api/v1/interviews', { params });
  return response.data.data;
}

export async function createInterview(payload) {
  const response = await api.post('/api/v1/interviews', payload);
  return response.data.data.interview;
}

export async function updateInterview(id, payload) {
  const response = await api.patch(`/api/v1/interviews/${id}`, payload);
  return response.data.data.interview;
}

export async function deleteInterview(id) {
  await api.delete(`/api/v1/interviews/${id}`);
}
