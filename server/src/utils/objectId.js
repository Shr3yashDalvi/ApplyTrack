import mongoose from 'mongoose';
import { AppError } from './AppError.js';

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_PATTERN.test(value) && mongoose.Types.ObjectId.isValid(value);
}

export function assertValidObjectId(value, resource = 'Resource') {
  if (!isValidObjectId(value)) {
    throw new AppError(`Invalid ${resource.toLowerCase()} identifier`, 400, 'INVALID_OBJECT_ID');
  }
}
