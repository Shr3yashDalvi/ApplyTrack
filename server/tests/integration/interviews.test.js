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
});
