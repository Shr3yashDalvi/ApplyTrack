import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationsPage } from '../pages/ApplicationsPage.jsx';
import { listApplications, updateApplicationStatus } from '../api/applications.js';

vi.mock('../api/applications.js', () => ({
  listApplications: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  updateApplicationStatus: vi.fn(),
  deleteApplication: vi.fn(),
  exportApplications: vi.fn(),
  checkDuplicates: vi.fn().mockResolvedValue({ duplicate: false, matches: [] }),
}));

describe('Status update interaction', () => {
  it('updates an application status from the list', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({
      applications: [
        {
          id: '507f1f77bcf86cd799439011',
          company: 'Northwind Labs',
          jobTitle: 'Software Developer Intern',
          status: 'Applied',
          priority: 'High',
        },
      ],
      pagination: { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    });
    updateApplicationStatus.mockResolvedValue({ status: 'Interview' });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ApplicationsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const select = await screen.findByLabelText('Update status for Software Developer Intern');
    await user.selectOptions(select, 'Interview');
    expect(updateApplicationStatus).toHaveBeenCalledWith('507f1f77bcf86cd799439011', 'Interview');
  });
});
