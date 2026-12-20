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

describe('Interviews API', () => {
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

  it('creates, updates and deletes an interview', async () => {
    const { agent, csrfToken, applicationId } = await authenticatedAgent();
    const created = await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
      applicationId,
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'Technical',
      meetingLink: 'https://meet.example.com/abc',
      notes: 'Review APIs',
    });

    expect(created.status).toBe(201);
    const interviewId = created.body.data.interview.id;

    const updated = await agent
      .patch(`/api/v1/interviews/${interviewId}`)
      .set('x-csrf-token', csrfToken)
      .send({ status: 'Completed', notes: 'Went well' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.interview.status).toBe('Completed');

    const removed = await agent.delete(`/api/v1/interviews/${interviewId}`).set('x-csrf-token', csrfToken);
    expect(removed.status).toBe(204);
  });

  it('rejects an invalid interview date', async () => {
    const { agent, csrfToken, applicationId } = await authenticatedAgent();
    const response = await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
      applicationId,
      scheduledAt: 'not-a-date',
      round: 'Round 1',
      type: 'HR',
    });
    expect(response.status).toBe(400);
  });

  it('rejects an invalid application reference', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const response = await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
      applicationId: '507f1f77bcf86cd799439011',
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'HR',
    });
    expect(response.status).toBe(404);
  });

  it('prevents associating an interview with another user application', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const other = await authenticatedAgent('other@example.com');

    const response = await other.agent.post('/api/v1/interviews').set('x-csrf-token', other.csrfToken).send({
      applicationId: owner.applicationId,
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'Technical',
    });

    expect(response.status).toBe(404);
  });

  it('paginates interviews', async () => {
    const { agent, csrfToken, applicationId } = await authenticatedAgent();
    for (let index = 0; index < 12; index += 1) {
      await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
        applicationId,
        scheduledAt: `2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`,
        round: `Round ${index + 1}`,
        type: 'Technical',
      });
    }

    const firstPage = await agent.get('/api/v1/interviews').query({ timeframe: 'all', page: 1, limit: 10 });
    const secondPage = await agent.get('/api/v1/interviews').query({ timeframe: 'all', page: 2, limit: 10 });

    expect(firstPage.body.data.interviews).toHaveLength(10);
    expect(firstPage.body.data.pagination.total).toBe(12);
    expect(firstPage.body.data.pagination.hasNextPage).toBe(true);
    expect(secondPage.body.data.interviews).toHaveLength(2);
    expect(secondPage.body.data.pagination.hasPreviousPage).toBe(true);
  });

  it('prevents cross-user interview reads, updates and deletes', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const created = await owner.agent.post('/api/v1/interviews').set('x-csrf-token', owner.csrfToken).send({
      applicationId: owner.applicationId,
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'Technical',
    });
    const interviewId = created.body.data.interview.id;

    const other = await authenticatedAgent('other@example.com');
    const read = await other.agent.get(`/api/v1/interviews/${interviewId}`);
    const update = await other.agent
      .patch(`/api/v1/interviews/${interviewId}`)
      .set('x-csrf-token', other.csrfToken)
      .send({ notes: 'Hijack' });
    const remove = await other.agent.delete(`/api/v1/interviews/${interviewId}`).set('x-csrf-token', other.csrfToken);

    expect(read.status).toBe(404);
    expect(update.status).toBe(404);
    expect(remove.status).toBe(404);
  });
});
