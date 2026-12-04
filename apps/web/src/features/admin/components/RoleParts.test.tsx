import type { PermissionItem, RoleItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PermissionModule, RoleList } from './RoleParts';

const role = (over: Partial<RoleItem>): RoleItem =>
  ({
    id: 'r1',
    code: 'ADMIN',
    name: 'Administrator',
    description: null,
    isSystem: true,
    permissionsLocked: true,
    userCount: 1,
    permissionCodes: [],
    ...over,
  }) as RoleItem;

const perms: PermissionItem[] = [
  {
    id: 'p1',
    code: 'academics.manage',
    name: 'Manage academic years',
    module: 'academics',
    description: null,
  },
  {
    id: 'p2',
    code: 'academics.read',
    name: 'View academic years',
    module: 'academics',
    description: null,
  },
];

describe('RoleList', () => {
  it('shows each role with code, System tag and user count, and marks the picked one', async () => {
    const onSelect = vi.fn();
    render(
      <RoleList
        roles={[
          role({}),
          role({
            id: 'r2',
            code: 'TEACHER',
            name: 'Teacher',
            permissionsLocked: false,
            userCount: 4,
          }),
          role({
            id: 'r3',
            code: 'CLERK',
            name: 'Clerk',
            isSystem: false,
            permissionsLocked: false,
          }),
        ]}
        selectedId="r1"
        onSelect={onSelect}
      />,
    );
    const admin = screen.getByRole('button', { name: /Administrator/ });
    expect(admin).toHaveAttribute('aria-pressed', 'true');
    expect(admin).toHaveTextContent('ADMIN');
    expect(admin).toHaveTextContent('System');
    expect(admin).toHaveTextContent('1 user');
    expect(screen.getByRole('button', { name: /Teacher/ })).toHaveTextContent('4 users');
    expect(screen.getByRole('button', { name: /Clerk/ })).not.toHaveTextContent('System');
    await userEvent.click(screen.getByRole('button', { name: /Clerk/ }));
    expect(onSelect).toHaveBeenCalledWith('r3');
  });
});

describe('PermissionModule', () => {
  function Harness({ editable, locked }: { editable: boolean; locked: boolean }) {
    const [open, setOpen] = useState(false);
    const [granted, setGranted] = useState(new Set(['academics.read']));
    return (
      <PermissionModule
        module="academics"
        items={perms}
        granted={granted}
        editable={editable}
        locked={locked}
        open={open}
        onToggleOpen={() => setOpen((o) => !o)}
        onToggle={(code, on) =>
          setGranted((g) => {
            const n = new Set(g);
            if (on) n.add(code);
            else n.delete(code);
            return n;
          })
        }
      />
    );
  }

  it('opens to its permissions (name and key) and toggles them when editable', async () => {
    render(<Harness editable locked={false} />);
    const header = screen.getByRole('button', { name: /Academics/ });
    expect(header).toHaveTextContent('2 permissions · 1 granted');
    await userEvent.click(header);
    expect(screen.getByText('academics.manage')).toBeVisible();
    const manage = screen.getByRole('checkbox', { name: /Manage academic years/ });
    expect(manage).not.toBeChecked();
    await userEvent.click(manage);
    expect(manage).toBeChecked();
    expect(header).toHaveTextContent('2 granted');
  });

  it('shows every permission on and locked for the Administrator', async () => {
    render(<Harness editable={false} locked />);
    await userEvent.click(screen.getByRole('button', { name: /Academics/ }));
    for (const box of screen.getAllByRole('checkbox')) {
      expect(box).toBeChecked();
      expect(box).toBeDisabled();
    }
  });
});
