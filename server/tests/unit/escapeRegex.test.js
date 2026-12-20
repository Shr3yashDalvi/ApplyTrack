import { describe, expect, it } from 'vitest';
import { escapeRegex } from '../../src/utils/escapeRegex.js';
import { isValidObjectId } from '../../src/utils/objectId.js';

describe('escapeRegex', () => {
  it('escapes regular expression metacharacters', () => {
    expect(escapeRegex('Acme (Remote)+')).toBe('Acme \\(Remote\\)\\+');
  });
});

describe('isValidObjectId', () => {
  it('accepts 24 character hex identifiers', () => {
    expect(isValidObjectId('507f1f77bcf86cd799439011')).toBe(true);
  });

  it('rejects invalid identifiers', () => {
    expect(isValidObjectId('not-an-id')).toBe(false);
    expect(isValidObjectId('507f1f77bcf86cd79943901')).toBe(false);
  });
});
