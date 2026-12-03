import type { NoticeItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NoticeCard, NoticeStatusBadge } from './NoticeParts';

const NOW = Date.parse('2026-12-04T06:00:00Z');
const notice = (over: Partial<NoticeItem> = {}): NoticeItem => ({
  id: 'n1',
  title: 'Staff meeting on Monday',
  body: 'In the hall at 3 pm.',
  audienceRoleCode: null,
  publishAt: null,
  expiresAt: null,
  isLive: true,
  createdAt: '2026-11-25T12:24:00.000Z',
  createdBy: { id: 'u1', fullName: 'School Administrator' },
  ...over,
});

describe('NoticeStatusBadge', () => {
  it('reads Showing, Scheduled (starts later) or Hidden', () => {
    const { rerender } = render(<NoticeStatusBadge item={notice()} now={NOW} />);
    expect(screen.getByText('Showing')).toBeInTheDocument();
    rerender(
      <NoticeStatusBadge
        item={notice({ isLive: false, publishAt: '2026-12-10T00:00:00Z' })}
        now={NOW}
      />,
    );
    expect(screen.getByText('Scheduled')).toBeInTheDocument();
    rerender(
      <NoticeStatusBadge
        item={notice({ isLive: false, expiresAt: '2026-12-01T00:00:00Z' })}
        now={NOW}
      />,
    );
    expect(screen.getByText('Hidden')).toBeInTheDocument();
  });
});

describe('NoticeCard', () => {
  it('shows the title, status, audience, created date and author, with Edit and Delete', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <ul>
        <NoticeCard
          item={notice()}
          audience="All staff"
          now={NOW}
          onEdit={onEdit}
          onDelete={onDelete}
          deleting={false}
        />
      </ul>,
    );
    expect(screen.getByRole('heading', { name: 'Staff meeting on Monday' })).toBeInTheDocument();
    expect(screen.getByText('Showing')).toBeInTheDocument();
    expect(screen.getByText('All staff')).toBeInTheDocument();
    expect(screen.getByText('School Administrator')).toBeInTheDocument();
    const edit = screen.getByRole('button', { name: 'Edit' });
    expect(edit).toHaveAccessibleDescription('Staff meeting on Monday');
    await userEvent.click(edit);
    expect(onEdit).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalled();
  });

  it('disables Delete while that notice is being deleted', () => {
    render(
      <ul>
        <NoticeCard
          item={notice()}
          audience="Teacher"
          now={NOW}
          onEdit={() => {}}
          onDelete={() => {}}
          deleting
        />
      </ul>,
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });
});
