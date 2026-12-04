import type { AnnouncementItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnnouncementCard } from './AnnouncementParts';

const item = (over: Partial<AnnouncementItem> = {}): AnnouncementItem => ({
  id: 'a1',
  title: 'Winter vacation from 25 December',
  slug: 'winter-vacation',
  body: 'School stays closed.',
  status: 'PUBLISHED',
  publishAt: '2026-11-23T04:30:00.000Z',
  expiresAt: null,
  isLive: true,
  createdAt: '2026-11-25T12:24:00.000Z',
  updatedAt: '2026-11-25T12:24:00.000Z',
  createdBy: { id: 'u1', fullName: 'School Administrator' },
  ...over,
});

describe('AnnouncementCard', () => {
  it('shows status, on-website tag, author and visibility, with edit and delete', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <ul>
        <AnnouncementCard item={item()} onEdit={onEdit} onDelete={onDelete} />
      </ul>,
    );
    expect(screen.getByText('Published')).toBeInTheDocument();
    expect(screen.getByText('On website')).toBeInTheDocument();
    expect(screen.getByText('School Administrator')).toBeInTheDocument();
    expect(screen.getByText(/Created 25 Nov 2026/)).toBeInTheDocument();
    expect(screen.getByText('Visible from 23 Nov 2026')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Edit Winter vacation/ }));
    expect(onEdit).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /^Delete Winter vacation/ }));
    expect(onDelete).toHaveBeenCalled();
  });

  it('a draft has no on-website tag or visibility line; an end date is shown', () => {
    const { unmount } = render(
      <ul>
        <AnnouncementCard
          item={item({ status: 'DRAFT', isLive: false })}
          onEdit={() => {}}
          onDelete={() => {}}
        />
      </ul>,
    );
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.queryByText('On website')).not.toBeInTheDocument();
    expect(screen.queryByText(/Visible from/)).not.toBeInTheDocument();
    unmount();
    render(
      <ul>
        <AnnouncementCard
          item={item({ expiresAt: '2026-12-31T12:00:00.000Z' })}
          onEdit={() => {}}
          onDelete={() => {}}
        />
      </ul>,
    );
    expect(screen.getByText('Visible from 23 Nov 2026 until 31 Dec 2026')).toBeInTheDocument();
  });
});
