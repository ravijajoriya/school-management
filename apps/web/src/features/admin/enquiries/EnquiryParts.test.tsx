import type { EnquiryListItem, EnquirySummary } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { EnquiryCard, EnquiryCounts } from './EnquiryParts';

const item = (over: Partial<EnquiryListItem> = {}): EnquiryListItem => ({
  id: 'e1',
  referenceNumber: 'DEMO-ENQ-0005',
  studentName: 'Advik Soni',
  guardianName: 'Kiran Soni',
  phone: '9414116924',
  email: null,
  classSought: { id: 'c1', name: 'Nursery' },
  status: 'NEW',
  source: 'WEBSITE',
  assignedTo: null,
  submittedAt: '2026-11-25T06:00:00.000Z',
  nextFollowUpAt: null,
  ...over,
});

const renderCard = (e: EnquiryListItem, now?: Date) =>
  render(
    <MemoryRouter>
      <ul>
        <EnquiryCard item={e} now={now} />
      </ul>
    </MemoryRouter>,
  );

describe('EnquiryCard', () => {
  it('links to the enquiry and shows reference, child, parent, phone, status and class', () => {
    renderCard(item());
    const link = screen.getByRole('link', { name: /DEMO-ENQ-0005/ });
    expect(link).toHaveAttribute('href', '/admin/enquiries/e1');
    expect(link).toHaveTextContent('Advik Soni');
    expect(link).toHaveTextContent('Kiran Soni');
    expect(link).toHaveTextContent('9414116924');
    expect(link).toHaveTextContent('New');
    expect(link).toHaveTextContent('Nursery');
    expect(screen.queryByText(/Follow-up due/)).not.toBeInTheDocument();
  });

  it('flags a follow-up that is due', () => {
    renderCard(
      item({ nextFollowUpAt: '2026-11-26T12:24:00.000Z' }),
      new Date('2026-12-01T00:00:00Z'),
    );
    expect(screen.getByText(/Follow-up due/)).toBeInTheDocument();
  });
});

describe('EnquiryCounts', () => {
  const summary: EnquirySummary = {
    byStatus: {
      NEW: 2,
      CONTACTED: 1,
      VISIT_SCHEDULED: 1,
      ADMISSION_CONFIRMED: 0,
      NOT_INTERESTED: 1,
      CLOSED: 1,
    },
    dueFollowUps: 2,
  };

  it('shows the total and per-status counts, and filters on click', async () => {
    const onPick = vi.fn();
    render(<EnquiryCounts summary={summary} active="CONTACTED" onPick={onPick} />);
    expect(screen.getByRole('button', { name: /^Total: 6/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: /^Contacted: 1/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: /^New: 2/ }));
    expect(onPick).toHaveBeenCalledWith('NEW');
    await userEvent.click(screen.getByRole('button', { name: /^Total: 6/ }));
    expect(onPick).toHaveBeenCalledWith('');
  });
});
