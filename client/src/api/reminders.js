import api from './client.js';

export async function listReminders(params) {
  const response = await api.get('/api/v1/reminders', { params });
  return response.data.data;
}

export async function createReminder(payload) {
  const response = await api.post('/api/v1/reminders', payload);
  return response.data.data.reminder;
}

export async function updateReminder(id, payload) {
  const response = await api.patch(`/api/v1/reminders/${id}`, payload);
  return response.data.data.reminder;
}

export async function deleteReminder(id) {
  await api.delete(`/api/v1/reminders/${id}`);
}
