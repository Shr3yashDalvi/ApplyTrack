import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationForm } from '../features/applications/ApplicationForm.jsx';

vi.mock('../api/applications.js', () => ({
  checkDuplicates: vi.fn().mockResolvedValue({ duplicate: false, matches: [] }),
}));

describe('Application form validation', () => {
  it('requires company and job title', async () => {
    const user = userEvent.setup();
    render(<ApplicationForm submitLabel="Create application" onSubmit={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Create application' }));
    expect(await screen.findByText('Company is required')).toBeInTheDocument();
    expect(screen.getByText('Job title is required')).toBeInTheDocument();
  });
});
