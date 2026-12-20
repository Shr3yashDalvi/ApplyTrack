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

describe('Analytics API', () => {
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
    return { agent, csrfToken };
  }

  it('returns zeros for an empty account', async () => {
    const { agent } = await authenticatedAgent();
    const overview = await agent.get('/api/v1/analytics/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.data.totalApplications).toBe(0);
    expect(overview.body.data.interviewConversionRate).toBe(0);
    expect(overview.body.data.offerConversionRate).toBe(0);

    const status = await agent.get('/api/v1/analytics/status-distribution');
    expect(status.body.data.distribution.every((entry) => entry.count === 0)).toBe(true);
  });

  it('calculates counts, distributions and conversion rates from real data', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    await createApplication(agent, csrfToken, { status: 'Saved', source: 'Campus', jobTitle: 'Saved Role' });
    await createApplication(agent, csrfToken, { status: 'Applied', source: 'LinkedIn', jobTitle: 'Applied Role' });
    await createApplication(agent, csrfToken, {
      status: 'Interview',
      source: 'LinkedIn',
      jobTitle: 'Interview Role',
    });
    await createApplication(agent, csrfToken, { status: 'Offer', source: 'Referral', jobTitle: 'Offer Role' });
    await createApplication(agent, csrfToken, {
      status: 'Rejected',
      source: 'Job board',
      jobTitle: 'Rejected Role',
    });
    await createApplication(agent, csrfToken, {
      status: 'Accepted',
      source: 'Referral',
      jobTitle: 'Accepted Role',
    });

    const overview = await agent.get('/api/v1/analytics/overview');
    expect(overview.body.data.totalApplications).toBe(6);
    expect(overview.body.data.applicationsSubmitted).toBe(5);
    expect(overview.body.data.offersReceived).toBe(2);
    expect(overview.body.data.rejections).toBe(1);
    expect(overview.body.data.acceptedOffers).toBe(1);
    expect(overview.body.data.interviewConversionRate).toBe(60);
    expect(overview.body.data.offerConversionRate).toBe(40);

    const status = await agent.get('/api/v1/analytics/status-distribution');
    const interview = status.body.data.distribution.find((entry) => entry.status === 'Interview');
    expect(interview.count).toBe(1);

    const sources = await agent.get('/api/v1/analytics/source-distribution');
    const linkedin = sources.body.data.distribution.find((entry) => entry.source === 'LinkedIn');
    expect(linkedin.count).toBe(2);

    const trends = await agent.get('/api/v1/analytics/application-trends');
    expect(trends.body.data.trends.length).toBeGreaterThan(0);
  });

  it('counts open deadlines from today onward as upcoming', async () => {
    const { agent, csrfToken } = await authenticatedAgent();
    const today = new Date();
    const future = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const past = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const todayValue = today.toISOString().slice(0, 10);

    await createApplication(agent, csrfToken, { jobTitle: 'Future Deadline', deadline: future, status: 'Applied' });
    await createApplication(agent, csrfToken, { jobTitle: 'Today Deadline', deadline: todayValue, status: 'Interview' });
    await createApplication(agent, csrfToken, { jobTitle: 'Past Deadline', deadline: past, status: 'Applied' });
    await createApplication(agent, csrfToken, {
      jobTitle: 'Closed Deadline',
      deadline: future,
      status: 'Rejected',
    });

    const overview = await agent.get('/api/v1/analytics/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.data.upcomingDeadlines).toBe(2);
  });

  it('returns user-specific analytics only', async () => {
    const owner = await authenticatedAgent('owner@example.com');
    await createApplication(owner.agent, owner.csrfToken, { status: 'Applied' });

    const other = await authenticatedAgent('other@example.com');
    const overview = await other.agent.get('/api/v1/analytics/overview');
    expect(overview.body.data.totalApplications).toBe(0);
  });
});
