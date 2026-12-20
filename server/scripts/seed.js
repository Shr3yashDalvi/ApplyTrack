import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { BCRYPT_ROUNDS } from '../src/config/constants.js';
import { User } from '../src/models/User.js';
import { Application } from '../src/models/Application.js';
import { Interview } from '../src/models/Interview.js';
import { Reminder } from '../src/models/Reminder.js';

dotenv.config();

const DEMO_EMAIL = 'demo.applytrack@example.com';
const DEMO_PASSWORD = 'DemoPass1';

function daysFromNow(days, hours = 10) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, 0, 0, 0);
  return date;
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed script is disabled in production');
  }

  if (process.env.MONGODB_URI === 'memory') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    await connectDatabase(memoryServer.getUri());
    console.log('Seeded an in-memory database. Restarting the API will clear this data.');
  } else {
    await connectDatabase();
  }

  const existingDemo = await User.findOne({ email: DEMO_EMAIL });
  if (existingDemo) {
    await Promise.all([
      Application.deleteMany({ userId: existingDemo._id }),
      Interview.deleteMany({ userId: existingDemo._id }),
      Reminder.deleteMany({ userId: existingDemo._id }),
      User.deleteOne({ _id: existingDemo._id }),
    ]);
  }

  const user = await User.create({
    name: 'Demo Candidate',
    email: DEMO_EMAIL,
    passwordHash: await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS),
    preferences: { theme: 'system' },
  });

  const applications = await Application.insertMany([
    {
      userId: user._id,
      company: 'Northwind Labs',
      jobTitle: 'Software Developer Intern',
      jobType: 'Internship',
      workMode: 'Hybrid',
      location: 'Pune',
      source: 'LinkedIn',
      applicationDate: daysFromNow(-12),
      deadline: daysFromNow(4),
      priority: 'High',
      status: 'Interview',
      notes: 'Prepare system design examples.',
      statusHistory: [
        { previousStatus: null, newStatus: 'Applied', changedAt: daysFromNow(-12) },
        { previousStatus: 'Applied', newStatus: 'Interview', changedAt: daysFromNow(-3) },
      ],
    },
    {
      userId: user._id,
      company: 'Cedar Analytics',
      jobTitle: 'Junior Full-Stack Engineer',
      jobType: 'Full-time',
      workMode: 'Remote',
      location: 'Remote',
      source: 'Company website',
      applicationDate: daysFromNow(-20),
      deadline: daysFromNow(2),
      priority: 'Medium',
      status: 'Applied',
      statusHistory: [{ previousStatus: null, newStatus: 'Applied', changedAt: daysFromNow(-20) }],
    },
    {
      userId: user._id,
      company: 'Harbor Retail',
      jobTitle: 'Frontend Engineer',
      jobType: 'Full-time',
      workMode: 'On-site',
      location: 'Bengaluru',
      source: 'Referral',
      applicationDate: daysFromNow(-30),
      priority: 'Low',
      status: 'Rejected',
      statusHistory: [
        { previousStatus: null, newStatus: 'Applied', changedAt: daysFromNow(-30) },
        { previousStatus: 'Applied', newStatus: 'Rejected', changedAt: daysFromNow(-8) },
      ],
    },
    {
      userId: user._id,
      company: 'Lumen Health',
      jobTitle: 'Graduate Software Engineer',
      jobType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Hyderabad',
      source: 'Campus',
      priority: 'Medium',
      status: 'Saved',
      deadline: daysFromNow(9),
      statusHistory: [{ previousStatus: null, newStatus: 'Saved', changedAt: daysFromNow(-1) }],
    },
    {
      userId: user._id,
      company: 'Orbit Cloud',
      jobTitle: 'Platform Engineering Intern',
      jobType: 'Internship',
      workMode: 'Remote',
      location: 'Remote',
      source: 'Job board',
      applicationDate: daysFromNow(-6),
      priority: 'High',
      status: 'Offer',
      statusHistory: [
        { previousStatus: null, newStatus: 'Applied', changedAt: daysFromNow(-6) },
        { previousStatus: 'Interview', newStatus: 'Offer', changedAt: daysFromNow(-1) },
      ],
    },
  ]);

  await Interview.create({
    userId: user._id,
    applicationId: applications[0]._id,
    scheduledAt: daysFromNow(2, 15),
    round: 'Round 1',
    type: 'Technical',
    meetingLink: 'https://meet.example.com/northwind-round-1',
    notes: 'Review REST APIs and MongoDB indexes.',
    status: 'Scheduled',
  });

  await Reminder.create({
    userId: user._id,
    applicationId: applications[1]._id,
    title: 'Follow up with Cedar Analytics',
    description: 'Send a short status email if there is no response.',
    dueAt: daysFromNow(1, 11),
  });

  console.log('Seed complete');
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
    await mongoose.disconnect();
  });
