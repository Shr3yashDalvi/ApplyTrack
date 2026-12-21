import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { User } from '../../src/models/User.js';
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

  afterEach(() => {
    vi.restoreAllMocks();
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
    expect(changed.body.data.csrfToken).toBeTruthy();

    const stillSignedIn = await agent.get('/api/v1/auth/me');
    expect(stillSignedIn.status).toBe(200);

    await agent.post('/api/v1/auth/logout').set('x-csrf-token', changed.body.data.csrfToken);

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
      algorithm: 'HS256',
    });
    const response = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(401);
  });

  it('rejects login passwords longer than the bcrypt-compatible limit', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    const csrfToken = await getCsrf(agent);
    const response = await agent
      .post('/api/v1/auth/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: 'alex@example.com', password: `Password1${'a'.repeat(70)}` });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns the same invalid-credentials response for an unknown email', async () => {
    const agent = request.agent(app);
    const { response } = await loginUser(agent, { email: 'missing@example.com', password: 'Password1' });
    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CREDENTIALS');
    expect(response.body.message).toBe('Invalid email or password');
  });

  it('revokes every session on logout', async () => {
    const first = request.agent(app);
    await registerUser(first);
    const second = request.agent(app);
    await loginUser(second);

    const csrfToken = await getCsrf(first);
    const loggedOut = await first.post('/api/v1/auth/logout').set('x-csrf-token', csrfToken);
    expect(loggedOut.status).toBe(200);

    const firstMe = await first.get('/api/v1/auth/me');
    const secondMe = await second.get('/api/v1/auth/me');
    expect(firstMe.status).toBe(401);
    expect(secondMe.status).toBe(401);
  });

  it('revokes other sessions after a password change and keeps the current session', async () => {
    const current = request.agent(app);
    const { csrfToken } = await registerUser(current);
    const other = request.agent(app);
    await loginUser(other);

    const changed = await current
      .patch('/api/v1/users/me/password')
      .set('x-csrf-token', csrfToken)
      .send({ currentPassword: 'Password1', newPassword: 'NewPass2' });
    expect(changed.status).toBe(200);

    const currentMe = await current.get('/api/v1/auth/me');
    const otherMe = await other.get('/api/v1/auth/me');
    expect(currentMe.status).toBe(200);
    expect(otherMe.status).toBe(401);
  });

  it('rejects tokens signed with an algorithm other than HS256', async () => {
    const token = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
      algorithm: 'HS384',
      expiresIn: '1h',
    });
    const response = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(401);
  });

  it('returns a server error when authentication hits a database failure', async () => {
    const agent = request.agent(app);
    await registerUser(agent);
    vi.spyOn(User, 'findById').mockRejectedValueOnce(new Error('database unavailable'));

    const response = await agent.get('/api/v1/auth/me');
    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.message).toBe('An unexpected error occurred');
    expect(JSON.stringify(response.body)).not.toContain('database unavailable');
  });

  it('does not reflect the request path in not-found responses', async () => {
    const response = await request(app).get('/api/v1/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Route not found');
    expect(response.body.message).not.toContain('does-not-exist');
  });
});
