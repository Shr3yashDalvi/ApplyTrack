import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  PRIORITIES,
  WORK_MODES,
} from '../config/constants.js';

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: null,
    },
    newStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: 8000,
      default: '',
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      required: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      required: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Other',
    },
    applicationDate: {
      type: Date,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
    },
    expectedSalary: {
      type: Number,
      min: 0,
      default: null,
    },
    recruiterName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: '',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Saved',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true },
);

applicationSchema.index({ userId: 1, createdAt: -1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, company: 1, jobTitle: 1 });
applicationSchema.index({ userId: 1, deadline: 1 });
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, priority: 1 });
applicationSchema.index({ userId: 1, jobType: 1, workMode: 1 });

export const Application = mongoose.model('Application', applicationSchema);
