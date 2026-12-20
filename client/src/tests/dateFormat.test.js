import { describe, expect, it } from 'vitest';
import { formatDate, toDateInputValue } from '../lib/utils.js';

describe('Date-only formatting', () => {
  it('keeps the stored UTC calendar day for date-only values', () => {
    expect(toDateInputValue('2026-03-20T00:00:00.000Z')).toBe('2026-03-20');
    expect(formatDate('2026-03-20T00:00:00.000Z')).toContain('20');
    expect(formatDate('2026-03-20T00:00:00.000Z')).toMatch(/Mar/i);
  });
});
