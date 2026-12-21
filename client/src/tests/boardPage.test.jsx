import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BoardPage } from '../pages/BoardPage.jsx';
import { listAllApplications } from '../api/applications.js';

vi.mock('../api/applications.js', () => ({
  listAllApplications: vi.fn(),
  updateApplicationStatus: vi.fn(),
}));

describe('Board page', () => {
  it('shows a filtered empty state when search matches nothing', async () => {
    const user = userEvent.setup();
    listAllApplications.mockResolvedValue({ applications: [] });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <BoardPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('No applications on the board')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Search board'), 'zzz');
    expect(await screen.findByText('No matching applications')).toBeInTheDocument();
  });
});
