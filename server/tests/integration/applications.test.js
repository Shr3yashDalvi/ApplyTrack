import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import {
  clearDatabase,
  createApplication,
  getApp,
  registerUser,
  sampleApplication,
  startTestDatabase,
  stopTestDatabase,
} from '../helpers.js';

describe('Applications API', () => {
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
    const { csrfToken } = await registerUser(agent, { email, name: 'Alex Morgan' });
    return { agent, csrfToken };
  }

  it('creates and retrieves an application', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    expect(created.status).toBe(201);
    expect(created.body.data.application.company).toBe('Northwind Labs');
    expect(created.body.data.application.statusHistory).toHaveLength(1);

    const list = await agent.get('/api/v1/applications');
    expect(list.status).toBe(200);
    expect(list.body.data.applications).toHaveLength(1);
    expect(list.body.data.pagination.total).toBe(1);
  });

  it('updates an application and records status history', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    const id = created.body.data.application.id;

    const updated = await agent
      .patch(`/api/v1/applications/${id}`)
      .set('x-csrf-token', csrfToken)
      .send({ notes: 'Updated notes', status: 'Interview' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.application.notes).toBe('Updated notes');
    expect(updated.body.data.application.status).toBe('Interview');
    expect(updated.body.data.application.statusHistory).toHaveLength(2);
  });

  it('does not record duplicate history for an unchanged status', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken, { status: 'Applied' });
    const id = created.body.data.application.id;

    const updated = await agent
      .patch(`/api/v1/applications/${id}/status`)
      .set('x-csrf-token', csrfToken)
      .send({ status: 'Applied' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.application.statusHistory).toHaveLength(1);
  });

  it('deletes an application', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    const id = created.body.data.application.id;

    const deleted = await agent.delete(`/api/v1/applications/${id}`).set('x-csrf-token', csrfToken);
    expect(deleted.status).toBe(204);

    const missing = await agent.get(`/api/v1/applications/${id}`);
    expect(missing.status).toBe(404);
  });

  it('rejects invalid application data', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const response = await agent
      .post('/api/v1/applications')
      .set('x-csrf-token', csrfToken)
      .send({ company: '', jobTitle: '' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an invalid ObjectId', async () => {
    const { agent } = await authenticatedAgent();
    const response = await agent.get('/api/v1/applications/not-an-id');
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 for a nonexistent application', async () => {
    const { agent } = await authenticatedAgent();
    const response = await agent.get('/api/v1/applications/507f1f77bcf86cd799439011');
    expect(response.status).toBe(404);
  });

  it('searches, filters, sorts and paginates applications', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, {
      company: 'Northwind Labs',
      jobTitle: 'Backend Intern',
      status: 'Applied',
      jobType: 'Internship',
      priority: 'High',
      workMode: 'Remote',
    });
    await createApplication(agent, csrfToken, {
      company: 'Cedar Analytics',
      jobTitle: 'Frontend Engineer',
      status: 'Saved',
      jobType: 'Full-time',
      priority: 'Low',
      workMode: 'On-site',
    });
    await createApplication(agent, csrfToken, {
      company: 'Northwind Labs',
      jobTitle: 'Platform Intern',
      status: 'Interview',
      jobType: 'Internship',
      priority: 'Medium',
      workMode: 'Hybrid',
    });

    const search = await agent.get('/api/v1/applications').query({ search: 'Northwind' });
    expect(search.body.data.applications).toHaveLength(2);

    const filtered = await agent.get('/api/v1/applications').query({
      status: 'Applied',
      jobType: 'Internship',
      priority: 'High',
      workMode: 'Remote',
    });
    expect(filtered.body.data.applications).toHaveLength(1);

    const sorted = await agent.get('/api/v1/applications').query({ sort: 'company' });
    expect(sorted.body.data.applications[0].company).toBe('Cedar Analytics');

    const paged = await agent.get('/api/v1/applications').query({ page: 1, limit: 2, sort: 'newest' });
    expect(paged.body.data.applications).toHaveLength(2);
    expect(paged.body.data.pagination.total).toBe(3);
    expect(paged.body.data.pagination.totalPages).toBe(2);
  });

  it('warns about duplicate company and job title without blocking create', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken);
    const second = await createApplication(agent, csrfToken);
    expect(second.status).toBe(201);
    expect(second.body.data.duplicateWarning).toBeTruthy();

    const otherRole = await createApplication(agent, csrfToken, { jobTitle: 'QA Intern' });
    expect(otherRole.body.data.duplicateWarning).toBeNull();
  });

  it('prevents cross-user reads, updates and deletes', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const created = await createApplication(owner.agent, owner.csrfToken);
    const id = created.body.data.application.id;

    const other = await authenticatedAgent('other@example.com');
    const read = await other.agent.get(`/api/v1/applications/${id}`);
    const update = await other.agent
      .patch(`/api/v1/applications/${id}`)
      .set('x-csrf-token', other.csrfToken)
      .send({ notes: 'Hijack' });
    const remove = await other.agent.delete(`/api/v1/applications/${id}`).set('x-csrf-token', other.csrfToken);

    expect(read.status).toBe(404);
    expect(update.status).toBe(404);
    expect(remove.status).toBe(404);

    const stillThere = await owner.agent.get(`/api/v1/applications/${id}`);
    expect(stillThere.status).toBe(200);
  });

  it('rejects unsafe query parameters', async () => {
    const { agent } = await authenticatedAgent();
    const response = await agent.get('/api/v1/applications').query({ status: 'Hacked' });
    expect(response.status).toBe(400);
  });

  it('exports applications as CSV', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, sampleApplication());
    const response = await agent.get('/api/v1/applications/export');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.text).toContain('Northwind Labs');
  });
});
