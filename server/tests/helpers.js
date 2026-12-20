import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/Application.js';
import { Interview } from '../src/models/Interview.js';
import { Reminder } from '../src/models/Reminder.js';
import { User } from '../src/models/User.js';

let mongoServer;

export async function startTestDatabase() {
  mongoServer = await MongoMemoryServer.create({
    binary: { version: '7.0.14' },
  });
  await mongoose.connect(mongoServer.getUri());
}

export async function stopTestDatabase() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

export async function clearDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Application.deleteMany({}),
    Interview.deleteMany({}),
    Reminder.deleteMany({}),
  ]);
}

export function getApp() {
  return createApp();
}

export async function getCsrf(agent) {
  const response = await agent.get('/api/v1/auth/csrf');
  return response.body.data.csrfToken;
}

export async function registerUser(agent, overrides = {}) {
  const csrfToken = await getCsrf(agent);
  const payload = {
    name: 'Alex Morgan',
    email: 'alex@example.com',
    password: 'Password1',
    ...overrides,
  };

  const response = await agent
    .post('/api/v1/auth/register')
    .set('x-csrf-token', csrfToken)
    .send(payload);

  return { response, payload, csrfToken: response.body.data?.csrfToken || csrfToken };
}

export async function loginUser(agent, { email = 'alex@example.com', password = 'Password1' } = {}) {
  const csrfToken = await getCsrf(agent);
  const response = await agent.post('/api/v1/auth/login').set('x-csrf-token', csrfToken).send({
    email,
    password,
  });
  return { response, csrfToken: response.body.data?.csrfToken || csrfToken };
}

export function sampleApplication(overrides = {}) {
  return {
    company: 'Northwind Labs',
    jobTitle: 'Software Developer Intern',
    jobDescription: 'Build internal tools.',
    jobType: 'Internship',
    workMode: 'Hybrid',
    location: 'Pune',
    jobUrl: 'https://example.com/jobs/intern',
    source: 'LinkedIn',
    applicationDate: '2026-03-01',
    deadline: '2026-03-20',
    expectedSalary: 25000,
    recruiterName: 'Priya Shah',
    recruiterEmail: 'priya@example.com',
    priority: 'High',
    status: 'Applied',
    notes: 'Follow up next week.',
    ...overrides,
  };
}

export async function createApplication(agent, csrfToken, overrides = {}) {
  return agent
    .post('/api/v1/applications')
    .set('x-csrf-token', csrfToken)
    .send(sampleApplication(overrides));
}

export { request };
