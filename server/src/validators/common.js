import { z } from 'zod';
import { isValidObjectId } from '../utils/objectId.js';

export const objectIdSchema = z
  .string()
  .refine((value) => isValidObjectId(value), { message: 'Invalid identifier' });

export const optionalUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => value === '' || /^https?:\/\//i.test(value), {
    message: 'URL must start with http:// or https://',
  })
  .optional()
  .or(z.literal(''));

export const optionalEmailSchema = z
  .union([z.email(), z.literal('')])
  .optional();

export const optionalDateSchema = z
  .union([z.iso.datetime({ offset: true }), z.iso.date(), z.literal(''), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === '' || value === null) return null;
    return new Date(value);
  });

export const requiredDateSchema = z
  .union([z.iso.datetime({ offset: true }), z.iso.date()])
  .transform((value) => new Date(value));

export function formatZodError(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}
