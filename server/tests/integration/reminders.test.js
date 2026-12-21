import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  clearDatabase,
  createApplication,
  getApp,
  registerUser,
  startTestDatabase,
  stopTestDatabase,
} from '../helpers.js';

describe('Reminders API', () => {
  let app;

  beforeAll(async () => {
    await startTestDatabase();
    app = getApp();
  });

  afterAll(async () => {
    await stopTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
  });

  async function authenticatedAgent(email = 'alex@example.com') {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent, { email });
    const created = await createApplication(agent, csrfToken);
    return { agent, csrfToken, applicationId: created.body.data.application.id };
  }

  it('creates, updates, completes and deletes a reminder', async () => {
    const { agent, csrfToken, applicationId } = await authenticatedAgent();
    const created = await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
      applicationId,
      title: 'Follow up with recruiter',
      dueAt: '2026-12-22T09:00:00.000Z',
    });
    expect(created.status).toBe(201);
    const reminderId = created.body.data.reminder.id;

    const updated = await agent
      .patch(`/api/v1/reminders/${reminderId}`)
      .set('x-csrf-token', csrfToken)
      .send({ title: 'Follow up tomorrow' });
    expect(updated.body.data.reminder.title).toBe('Follow up tomorrow');

    const completed = await agent
      .patch(`/api/v1/reminders/${reminderId}`)
      .set('x-csrf-token', csrfToken)
      .send({ completed: true });
    expect(completed.body.data.reminder.completed).toBe(true);
    expect(completed.body.data.reminder.completedAt).toBeTruthy();

    const removed = await agent.delete(`/api/v1/reminders/${reminderId}`).set('x-csrf-token', csrfToken);
    expect(removed.status).toBe(204);
  });

  it('lists upcoming and overdue reminders', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
      title: 'Past follow-up',
      dueAt: '2020-01-01T09:00:00.000Z',
    });
    await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
      title: 'Future follow-up',
      dueAt: '2099-01-01T09:00:00.000Z',
    });

    const overdue = await agent.get('/api/v1/reminders').query({ status: 'overdue' });
    const upcoming = await agent.get('/api/v1/reminders').query({ status: 'upcoming' });

    expect(overdue.body.data.reminders).toHaveLength(1);
    expect(overdue.body.data.reminders[0].overdue).toBe(true);
    expect(upcoming.body.data.reminders).toHaveLength(1);
    expect(upcoming.body.data.reminders[0].title).toBe('Future follow-up');
  });

  it('paginates reminders', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    for (let index = 0; index < 12; index += 1) {
      await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
        title: `Follow up ${index + 1}`,
        dueAt: `2026-06-${String(index + 1).padStart(2, '0')}T09:00:00.000Z`,
      });
    }

    const firstPage = await agent.get('/api/v1/reminders').query({ status: 'all', page: 1, limit: 10 });
    const secondPage = await agent.get('/api/v1/reminders').query({ status: 'all', page: 2, limit: 10 });

    expect(firstPage.body.data.reminders).toHaveLength(10);
    expect(firstPage.body.data.pagination.total).toBe(12);
    expect(firstPage.body.data.pagination.hasNextPage).toBe(true);
    expect(secondPage.body.data.reminders).toHaveLength(2);
    expect(secondPage.body.data.pagination.hasPreviousPage).toBe(true);
  });

  it('enforces reminder ownership', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const created = await owner.agent.post('/api/v1/reminders').set('x-csrf-token', owner.csrfToken).send({
      title: 'Owner reminder',
      dueAt: '2026-12-22T09:00:00.000Z',
    });
    const reminderId = created.body.data.reminder.id;

    const other = await authenticatedAgent('other@example.com');
    const update = await other.agent
      .patch(`/api/v1/reminders/${reminderId}`)
      .set('x-csrf-token', other.csrfToken)
      .send({ completed: true });
    const remove = await other.agent
      .delete(`/api/v1/reminders/${reminderId}`)
      .set('x-csrf-token', other.csrfToken);

    expect(update.status).toBe(404);
    expect(remove.status).toBe(404);
  });

  it('prevents creating a reminder with another user\'s application ID', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const other = await authenticatedAgent('other@example.com');

    const response = await other.agent.post('/api/v1/reminders').set('x-csrf-token', other.csrfToken).send({
      applicationId: owner.applicationId,
      title: 'Hijack reminder',
      dueAt: '2026-12-22T09:00:00.000Z',
    });

    expect(response.status).toBe(404);
    const ownerReminders = await owner.agent.get('/api/v1/reminders');
    expect(ownerReminders.body.data.reminders).toHaveLength(0);
  });

  it('prevents updating a reminder with another user\'s application ID', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const other = await authenticatedAgent('other@example.com');
    const created = await other.agent.post('/api/v1/reminders').set('x-csrf-token', other.csrfToken).send({
      title: 'Other reminder',
      dueAt: '2026-12-22T09:00:00.000Z',
    });

    const response = await other.agent
      .patch(`/api/v1/reminders/${created.body.data.reminder.id}`)
      .set('x-csrf-token', other.csrfToken)
      .send({ applicationId: owner.applicationId });

    expect(response.status).toBe(404);
    const reminders = await other.agent.get('/api/v1/reminders');
    expect(reminders.body.data.reminders[0].applicationId).toBeNull();
  });
});
