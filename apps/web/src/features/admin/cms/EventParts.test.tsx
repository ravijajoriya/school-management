import type { EventItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { endLabel } from './event-time';
import { EventCard, EventStatusBadge } from './EventParts';

const event = (over: Partial<EventItem> = {}): EventItem => ({
  id: 'e1',
  title: 'Annual Sports Day',
  slug: 'annual-sports-day',
  description: null,
  venue: 'School playground',
  startsAt: '2026-12-15T03:30:00.000Z',
  endsAt: '2026-12-15T08:30:00.000Z',
  status: 'PUBLISHED',
  createdAt: '2026-11-25T12:24:00.000Z',
  createdBy: { id: 'u1', fullName: 'School Administrator' },
  ...over,
});

describe('endLabel', () => {
  it('shows only the time when the event ends the same day', () => {
    expect(endLabel('2026-12-15T03:30:00.000Z', '2026-12-15T08:30:00.000Z')).toMatch(
      /^\d{1,2}:\d{2}\s?[ap]m$/i,
    );
    expect(endLabel('2026-12-15T03:30:00.000Z', '2026-12-16T08:30:00.000Z')).toMatch(/16 Dec/);
  });
});

describe('EventStatusBadge', () => {
  it('labels each status', () => {
    const { rerender } = render(<EventStatusBadge status="PUBLISHED" />);
    expect(screen.getByText('Published')).toBeInTheDocument();
    rerender(<EventStatusBadge status="DRAFT" />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
    rerender(<EventStatusBadge status="CANCELLED" />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });
});

describe('EventCard', () => {
  it('shows title, status, when and venue, with Edit and Delete', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <ul>
        <EventCard item={event()} onEdit={onEdit} onDelete={onDelete} deleting={false} />
      </ul>,
    );
    expect(screen.getByRole('heading', { name: 'Annual Sports Day' })).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
    expect(screen.getByText('School playground')).toBeInTheDocument();
    expect(screen.getByText(/^until /)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalled();
  });

  it('says when no venue is set and blocks Delete while deleting', () => {
    render(
      <ul>
        <EventCard
          item={event({ venue: null, endsAt: null })}
          onEdit={() => {}}
          onDelete={() => {}}
          deleting
        />
      </ul>,
    );
    expect(screen.getByText('Venue not set')).toBeInTheDocument();
    expect(screen.queryByText(/^until /)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });
});
