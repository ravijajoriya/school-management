import type { ContactMessageItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageCard } from './ContactMessageParts';

const item = (over: Partial<ContactMessageItem> = {}): ContactMessageItem => ({
  id: 'm1',
  fullName: 'Deepak Saini',
  email: 'deepak@demo.local',
  phone: '9829012345',
  message: 'Is there a school bus from Jagatpura?',
  status: 'NEW',
  createdAt: '2026-11-25T09:24:00.000Z',
  handledBy: null,
  handledAt: null,
  ...over,
});

const renderCard = (m: ContactMessageItem, busy: 'READ' | 'ARCHIVED' | null = null) => {
  const onSetStatus = vi.fn();
  render(
    <ul>
      <MessageCard item={m} busy={busy} onSetStatus={onSetStatus} />
    </ul>,
  );
  return onSetStatus;
};

describe('MessageCard', () => {
  it('shows the sender, contact links, message and New badge', () => {
    renderCard(item());
    expect(screen.getByRole('heading', { name: 'Deepak Saini' })).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'deepak@demo.local' })).toHaveAttribute(
      'href',
      'mailto:deepak@demo.local',
    );
    expect(screen.getByRole('link', { name: '9829012345' })).toHaveAttribute(
      'href',
      'tel:9829012345',
    );
    expect(screen.getByText('Is there a school bus from Jagatpura?')).toBeInTheDocument();
  });

  it('offers Mark read and Archive on a new message, described by the sender', async () => {
    const onSetStatus = renderCard(item());
    const markRead = screen.getByRole('button', { name: 'Mark read' });
    expect(markRead).toHaveAccessibleDescription('Deepak Saini');
    await userEvent.click(markRead);
    expect(onSetStatus).toHaveBeenCalledWith('READ');
    await userEvent.click(screen.getByRole('button', { name: 'Archive' }));
    expect(onSetStatus).toHaveBeenCalledWith('ARCHIVED');
  });

  it('only offers Archive once read, and shows who handled it', () => {
    renderCard(
      item({
        status: 'READ',
        handledBy: { id: 'u1', fullName: 'School Administrator' },
        handledAt: '2026-11-25T10:00:00.000Z',
      }),
    );
    expect(screen.getByText('Read')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark read' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Archive' })).toBeInTheDocument();
    expect(screen.getByText(/Handled by School Administrator/)).toBeInTheDocument();
  });

  it('offers Restore on an archived message', async () => {
    const onSetStatus = renderCard(item({ status: 'ARCHIVED' }));
    expect(screen.queryByRole('button', { name: 'Archive' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(onSetStatus).toHaveBeenCalledWith('READ');
  });

  it('disables the actions while one is in progress', () => {
    renderCard(item(), 'READ');
    expect(screen.getByRole('button', { name: /Mark read/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Archive' })).toBeDisabled();
  });
});
