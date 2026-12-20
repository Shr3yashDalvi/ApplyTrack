import { describe, expect, it } from 'vitest';
import { toApplicationPayload } from '../features/applications/schema.js';

describe('Application payload mapping', () => {
  it('stores a blank expected salary as null instead of zero', () => {
    const payload = toApplicationPayload({
      company: 'Northwind Labs',
      jobTitle: 'Intern',
      expectedSalary: '',
      applicationDate: '',
      deadline: '',
    });

    expect(payload.expectedSalary).toBeNull();
  });
});
