import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { InterviewsPage } from '../pages/InterviewsPage.jsx';
import { listAllApplications } from '../api/applications.js';
import { listAllInterviews } from '../api/interviews.js';

vi.mock('../api/applications.js', () => ({
  listAllApplications: vi.fn(),
}));

vi.mock('../api/interviews.js', () => ({
  listAllInterviews: vi.fn(),
  createInterview: vi.fn(),
  updateInterview: vi.fn(),
  deleteInterview: vi.fn(),
}));

describe('Interviews page', () => {
  it('shows an application-load error and disables scheduling', async () => {
    listAllInterviews.mockResolvedValue({ interviews: [] });
    listAllApplications.mockRejectedValue({ response: { data: { message: 'Unable to load applications' } } });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <InterviewsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Unable to load applications')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schedule interview' })).toBeDisabled();
    expect(screen.queryByText('Schedule interview', { selector: 'h2' })).not.toBeInTheDocument();
  });
});
