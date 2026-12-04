import type { UserListItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pencil } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { UserCard, UserStatusBadge } from './UserParts';

const user = (over: Partial<UserListItem> = {}): UserListItem =>
  ({
    id: 'u1',
    fullName: 'Demo Teacher',
    email: 'teacher@school.local',
    phone: '9829012345',
    status: 'ACTIVE',
    mustChangePassword: false,
    lastLoginAt: '2026-11-21T09:18:00.000Z',
    roles: [{ id: 'r1', code: 'TEACHER', name: 'Teacher' }],
    ...over,
  }) as UserListItem;

const renderCard = (u: UserListItem, onEdit = vi.fn()) =>
  render(
    <ul>
      <UserCard user={u} actions={[{ label: 'Edit user', icon: Pencil, onSelect: onEdit }]} />
    </ul>,
  );

describe('UserCard', () => {
  it('shows name, status, email, phone, last sign-in and roles', () => {
    renderCard(user());
    expect(screen.getByRole('heading', { name: 'Demo Teacher' })).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('teacher@school.local')).toBeInTheDocument();
    expect(screen.getByText('9829012345')).toBeInTheDocument();
    expect(screen.getByText(/^Last sign-in: /)).toBeInTheDocument();
    expect(screen.getByText('Teacher')).toBeInTheDocument();
    expect(screen.queryByText('Password change pending')).not.toBeInTheDocument();
  });

  it('flags a pending password change and a user who never signed in', () => {
    renderCard(user({ mustChangePassword: true, lastLoginAt: null, phone: null }));
    expect(screen.getByText('Password change pending')).toBeInTheDocument();
    expect(screen.getByText('Never signed in')).toBeInTheDocument();
    expect(screen.queryByText('9829012345')).not.toBeInTheDocument();
  });

  it('opens the actions menu and runs an action', async () => {
    const onEdit = vi.fn();
    renderCard(user(), onEdit);
    await userEvent.click(screen.getByRole('button', { name: 'User actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit user' }));
    expect(onEdit).toHaveBeenCalled();
  });
});

describe('UserStatusBadge', () => {
  it('labels each status', () => {
    const { rerender } = render(<UserStatusBadge status="INACTIVE" />);
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    rerender(<UserStatusBadge status="LOCKED" />);
    expect(screen.getByText('Locked')).toBeInTheDocument();
  });
});
