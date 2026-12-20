import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import {
  clearDatabase,
  getApp,
  getCsrf,
  loginUser,
  registerUser,
  startTestDatabase,
  stopTestDatabase,
} from '../helpers.js';

describe('Authentication API', () => {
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

  it('registers a user without exposing the password hash', async () => {
    const agent = request.agent(app);
    const { response } = await registerUser(agent);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe('alex@example.com');
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(JSON.stringify(response.body)).not.toContain('passwordHash');
  });

  it('rejects duplicate email registration', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    const { response } = await registerUser(agent);
    expect(response.status).toBe(409);
    expect(response.body.code).toBe('EMAIL_IN_USE');
  });

  it('rejects invalid registration input', async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrf(agent);
    const response = await agent.post('/api/v1/auth/register').set('x-csrf-token', csrfToken).send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('logs in with valid credentials', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    await agent.post('/api/v1/auth/logout').set('x-csrf-token', await getCsrf(agent));

    const freshAgent = request.agent(app);
    const { response } = await loginUser(freshAgent);
    expect(response.status).toBe(200);
    expect(response.body.data.user.email).toBe('alex@example.com');
  });

  it('rejects an incorrect password', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    const { response } = await loginUser(agent, { password: 'WrongPass1' });
    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects unauthenticated access to a protected route', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const response = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.value');
    expect(response.status).toBe(401);
  });

  it('rejects cookie-authenticated mutations that skip CSRF by sending a dummy Bearer header', async () => {
    const agent = request.agent(app);
    await registerUser(agent);

    const response = await agent
      .post('/api/v1/applications')
      .set('Authorization', 'Bearer dummy.token.value')
      .send({
        company: 'Northwind Labs',
        jobTitle: 'Software Developer Intern',
        jobType: 'Internship',
        workMode: 'Hybrid',
      });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('CSRF_INVALID');
  });

  it('changes the password and rejects the previous password', async () => {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent);

    const changed = await agent
      .patch('/api/v1/users/me/password')
      .set('x-csrf-token', csrfToken)
      .send({ currentPassword: 'Password1', newPassword: 'NewPass2' });
    expect(changed.status).toBe(200);

    await agent.post('/api/v1/auth/logout').set('x-csrf-token', csrfToken);

    const oldLogin = await loginUser(request.agent(app), { password: 'Password1' });
    expect(oldLogin.response.status).toBe(401);

    const newLogin = await loginUser(request.agent(app), { password: 'NewPass2' });
    expect(newLogin.response.status).toBe(200);
  });

  it('rejects a password change when the current password is wrong', async () => {
    const agent = request.agent(app);
    const { csrfToken } = await registerUser(agent);

    const response = await agent
      .patch('/api/v1/users/me/password')
      .set('x-csrf-token', csrfToken)
      .send({ currentPassword: 'WrongPass1', newPassword: 'NewPass2' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_CURRENT_PASSWORD');
  });

  it('rejects an expired token', async () => {
    const token = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const response = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(401);
  });
});
