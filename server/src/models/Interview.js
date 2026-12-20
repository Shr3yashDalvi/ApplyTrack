import mongoose from 'mongoose';
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../config/constants.js';

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    round: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    type: {
      type: String,
      enum: INTERVIEW_TYPES,
      required: true,
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    status: {
      type: String,
      enum: INTERVIEW_STATUSES,
      default: 'Scheduled',
    },
  },
  { timestamps: true },
);

interviewSchema.index({ userId: 1, scheduledAt: 1 });
interviewSchema.index({ userId: 1, status: 1, scheduledAt: 1 });
interviewSchema.index({ applicationId: 1, userId: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
