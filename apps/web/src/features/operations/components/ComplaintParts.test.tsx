import type { ComplaintItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { ComplaintCard, ComplaintStatusTile } from './ComplaintParts';

const complaint = (over: Partial<ComplaintItem> = {}): ComplaintItem => ({
  id: 'c1',
  referenceNumber: 'CMP-2026-00009',
  category: 'FEES',
  subject: 'Receipt not received for October',
  description: '',
  submittedByName: 'Sunita Meena',
  contactPhone: null,
  status: 'RESOLVED',
  assignedTo: null,
  resolutionNotes: null,
  createdBy: 'Office',
  createdAt: '2026-11-22T12:24:00.000Z',
  history: [],
  ...over,
});

describe('ComplaintCard', () => {
  it('shows reference, status, subject, who raised it and when, linking to the complaint', () => {
    renderRoutes(
      [
        {
          path: '/',
          element: (
            <ul>
              <ComplaintCard complaint={complaint()} />
            </ul>
          ),
        },
      ],
      { initialPath: '/' },
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/admin/complaints/c1');
    expect(link).toHaveTextContent('CMP-2026-00009');
    expect(screen.getByText('Resolved')).toHaveClass('bg-green-100');
    expect(link).toHaveTextContent('Receipt not received for October');
    expect(link).toHaveTextContent('From Sunita Meena');
    expect(link).toHaveTextContent('22 Nov 2026');
    expect(link).toHaveTextContent('Not assigned');
    expect(link).toHaveClass('border-l-green-400');
  });
});

describe('ComplaintStatusTile', () => {
  it('shows the count and toggles the filter', async () => {
    const onClick = vi.fn();
    render(<ComplaintStatusTile status="OPEN" count={3} active={false} onClick={onClick} />);
    const tile = screen.getByRole('button', { name: 'Open 3' });
    expect(tile).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(tile);
    expect(onClick).toHaveBeenCalled();
  });
});
