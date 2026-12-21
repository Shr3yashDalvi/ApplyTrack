import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { Application } from '../../src/models/Application.js';
import { Interview } from '../../src/models/Interview.js';
import { Reminder } from '../../src/models/Reminder.js';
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

  afterEach(() => {
    vi.restoreAllMocks();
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

  it('sorts applications with missing deadlines after dated deadlines', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, { jobTitle: 'No deadline', deadline: null });
    await createApplication(agent, csrfToken, { jobTitle: 'Soon', deadline: '2026-04-01' });
    await createApplication(agent, csrfToken, { jobTitle: 'Later', deadline: '2026-05-01' });

    const sorted = await agent.get('/api/v1/applications').query({ sort: 'deadline' });
    expect(sorted.body.data.applications.map((application) => application.jobTitle)).toEqual([
      'Soon',
      'Later',
      'No deadline',
    ]);
  });

  it('ignores client-supplied ownership fields on create', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const response = await agent
      .post('/api/v1/applications')
      .set('x-csrf-token', csrfToken)
      .send({
        ...sampleApplication(),
        userId: '507f1f77bcf86cd799439011',
        statusHistory: [{ previousStatus: null, newStatus: 'Accepted' }],
      });

    expect(response.status).toBe(201);
    expect(response.body.data.application.userId).not.toBe('507f1f77bcf86cd799439011');
    expect(response.body.data.application.statusHistory).toHaveLength(1);
  });

  it('treats regex characters in search as literal text', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, { company: 'Acme (Labs)' });
    const response = await agent.get('/api/v1/applications').query({ search: 'Acme (' });
    expect(response.status).toBe(200);
    expect(response.body.data.applications).toHaveLength(1);
  });

  it('keeps the parent application when interview deletion fails', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    const applicationId = created.body.data.application.id;

    await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
      applicationId,
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'Technical',
    });

    vi.spyOn(Interview, 'deleteMany').mockRejectedValueOnce(new Error('interview delete failed'));
    const deleted = await agent.delete(`/api/v1/applications/${applicationId}`).set('x-csrf-token', csrfToken);
    expect(deleted.status).toBe(500);

    const remaining = await Application.findById(applicationId);
    expect(remaining).toBeTruthy();
    const interviews = await agent.get('/api/v1/interviews');
    expect(interviews.body.data.interviews).toHaveLength(1);
  });

  it('keeps the parent application when reminder deletion fails', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    const applicationId = created.body.data.application.id;

    await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
      applicationId,
      title: 'Follow up',
      dueAt: '2026-04-11T10:00:00.000Z',
    });

    vi.spyOn(Reminder, 'deleteMany').mockRejectedValueOnce(new Error('reminder delete failed'));
    const deleted = await agent.delete(`/api/v1/applications/${applicationId}`).set('x-csrf-token', csrfToken);
    expect(deleted.status).toBe(500);

    const remaining = await Application.findById(applicationId);
    expect(remaining).toBeTruthy();
  });

  it('deletes linked interviews and reminders with the application', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const created = await createApplication(agent, csrfToken);
    const applicationId = created.body.data.application.id;

    await agent.post('/api/v1/interviews').set('x-csrf-token', csrfToken).send({
      applicationId,
      scheduledAt: '2026-04-10T10:00:00.000Z',
      round: 'Round 1',
      type: 'Technical',
    });
    await agent.post('/api/v1/reminders').set('x-csrf-token', csrfToken).send({
      applicationId,
      title: 'Follow up',
      dueAt: '2026-04-11T10:00:00.000Z',
    });

    const deleted = await agent.delete(`/api/v1/applications/${applicationId}`).set('x-csrf-token', csrfToken);
    expect(deleted.status).toBe(204);

    const interviews = await agent.get('/api/v1/interviews');
    const reminders = await agent.get('/api/v1/reminders');
    expect(interviews.body.data.interviews).toHaveLength(0);
    expect(reminders.body.data.reminders).toHaveLength(0);
  });

  it('stores blank and null salaries as empty instead of zero', async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    const blank = await createApplication(agent, csrfToken, {
      jobTitle: 'Blank Salary Role',
      expectedSalary: '',
    });
    const missing = await createApplication(agent, csrfToken, {
      jobTitle: 'Null Salary Role',
      expectedSalary: null,
    });
    const zero = await createApplication(agent, csrfToken, {
      jobTitle: 'Zero Salary Role',
      expectedSalary: 0,
    });

    expect(blank.status).toBe(201);
    expect(blank.body.data.application.expectedSalary).toBeNull();
    expect(missing.status).toBe(201);
    expect(missing.body.data.application.expectedSalary).toBeNull();
    expect(zero.status).toBe(201);
    expect(zero.body.data.application.expectedSalary).toBe(0);
  });

  it('neutralizes spreadsheet formulas in CSV export', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, { company: '=CMD()', notes: '+SUM(A1)' });

    const response = await agent.get('/api/v1/applications/export');
    expect(response.status).toBe(200);
    expect(response.text).toContain("'=CMD()");
    expect(response.text).toContain("'+SUM(A1)");
  });

  it('exports applications as CSV', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, sampleApplication());
    const response = await agent.get('/api/v1/applications/export');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.text).toContain('Northwind Labs');
  });

  it('hides another user\'s applications from list and CSV export', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    await createApplication(owner.agent, owner.csrfToken, {
      company: 'Owner Secret Co',
      jobTitle: 'Private Role',
      notes: 'Owner private notes',
    });

    const other = await authenticatedAgent('other@example.com');
    const list = await other.agent.get('/api/v1/applications');
    expect(list.status).toBe(200);
    expect(list.body.data.applications).toHaveLength(0);
    expect(JSON.stringify(list.body)).not.toContain('Owner Secret Co');
    expect(JSON.stringify(list.body)).not.toContain('Owner private notes');

    const exported = await other.agent.get('/api/v1/applications/export');
    expect(exported.status).toBe(200);
    expect(exported.text).not.toContain('Owner Secret Co');
    expect(exported.text).not.toContain('Private Role');
    expect(exported.text).not.toContain('Owner private notes');
  });

  it('updates status through the dedicated endpoint and records history', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    const created = await createApplication(owner.agent, owner.csrfToken, { status: 'Applied' });
    const id = created.body.data.application.id;

    const updated = await owner.agent
      .patch(`/api/v1/applications/${id}/status`)
      .set('x-csrf-token', owner.csrfToken)
      .send({ status: 'Interview' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.application.status).toBe('Interview');
    expect(updated.body.data.application.statusHistory).toHaveLength(2);
    expect(updated.body.data.application.statusHistory[1]).toMatchObject({
      previousStatus: 'Applied',
      newStatus: 'Interview',
    });

    const other = await authenticatedAgent('other@example.com');
    const hijack = await other.agent
      .patch(`/api/v1/applications/${id}/status`)
      .set('x-csrf-token', other.csrfToken)
      .send({ status: 'Rejected' });
    expect(hijack.status).toBe(404);

    const unchanged = await owner.agent.get(`/api/v1/applications/${id}`);
    expect(unchanged.body.data.application.status).toBe('Interview');
    expect(unchanged.body.data.application.statusHistory).toHaveLength(2);
  });
});
