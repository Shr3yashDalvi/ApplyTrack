import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationsPage } from '../pages/ApplicationsPage.jsx';
import { exportApplications, listApplications } from '../api/applications.js';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../api/applications.js', () => ({
  listApplications: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  updateApplicationStatus: vi.fn(),
  deleteApplication: vi.fn(),
  exportApplications: vi.fn(),
  checkDuplicates: vi.fn().mockResolvedValue({ duplicate: false, matches: [] }),
}));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ApplicationsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Applications page', () => {
  it('renders a loading state', () => {
    listApplications.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(document.querySelector('.animate-pulse')).toBeTruthy();
  });

  it('renders an empty state', async () => {
    listApplications.mockResolvedValue({ applications: [], pagination: { page: 1, totalPages: 0 } });
    renderPage();
    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
  });

  it('renders an error state', async () => {
    listApplications.mockRejectedValue({ response: { data: { message: 'Unable to load applications' } } });
    renderPage();
    expect(await screen.findByText('Unable to load applications')).toBeInTheDocument();
  });

  it('renders the application list', async () => {
    listApplications.mockResolvedValue({
      applications: [
        {
          id: '507f1f77bcf86cd799439011',
          company: 'Northwind Labs',
          jobTitle: 'Software Developer Intern',
          status: 'Applied',
          priority: 'High',
          deadline: '2026-03-20',
        },
      ],
      pagination: { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    });
    renderPage();
    expect(await screen.findByText('Software Developer Intern')).toBeInTheDocument();
    expect(screen.getByText('Northwind Labs')).toBeInTheDocument();
  });

  it('requests the next page when Next is clicked', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({
      applications: [
        {
          id: '507f1f77bcf86cd799439011',
          company: 'Northwind Labs',
          jobTitle: 'Software Developer Intern',
          status: 'Applied',
          priority: 'High',
          deadline: '2026-03-20',
        },
      ],
      pagination: { page: 1, totalPages: 2, hasNextPage: true, hasPreviousPage: false },
    });
    renderPage();
    expect(await screen.findByText('Software Developer Intern')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(listApplications).toHaveBeenCalledWith(expect.objectContaining({ page: 2 }));
  });

  it('downloads a CSV export on success', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({ applications: [], pagination: { page: 1, totalPages: 0 } });
    exportApplications.mockResolvedValue(new Blob(['company,jobTitle'], { type: 'text/csv' }));
    const createObjectURL = vi.fn(() => 'blob:csv');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderPage();
    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Export CSV' }));

    expect(exportApplications).toHaveBeenCalled();
    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    click.mockRestore();
    vi.unstubAllGlobals();
  });

  it('shows the API message when CSV export fails', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({ applications: [], pagination: { page: 1, totalPages: 0 } });
    exportApplications.mockRejectedValue({
      response: { data: { message: 'Unable to export applications', code: 'EXPORT_FAILED' } },
    });

    renderPage();
    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Export CSV' }));

    expect(toast.error).toHaveBeenCalledWith('Unable to export applications');
  });
});
