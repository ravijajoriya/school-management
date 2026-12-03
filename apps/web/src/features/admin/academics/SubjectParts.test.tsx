import type { SubjectItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SubjectRow } from './SubjectParts';

const subject = (over: Partial<SubjectItem> = {}): SubjectItem => ({
  id: 's1',
  code: 'HIN',
  name: 'Hindi',
  description: null,
  isActive: true,
  ...over,
});

describe('SubjectRow', () => {
  it('shows the name and code, with Edit and a menu to mark it not in use', async () => {
    const onEdit = vi.fn();
    const onToggleActive = vi.fn();
    render(
      <ul>
        <SubjectRow subject={subject()} onEdit={onEdit} onToggleActive={onToggleActive} />
      </ul>,
    );
    expect(screen.getByText('Hindi')).toBeInTheDocument();
    expect(screen.getByText('HIN')).toBeInTheDocument();
    expect(screen.getByText('अ')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit Hindi' }));
    expect(onEdit).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'More for Hindi' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Mark not in use/ }));
    expect(onToggleActive).toHaveBeenCalled();
  });

  it('tags a subject that is not in use and offers to bring it back; read-only has no buttons', async () => {
    const { unmount } = render(
      <ul>
        <SubjectRow subject={subject({ isActive: false })} onToggleActive={() => {}} />
      </ul>,
    );
    expect(screen.getByText('Not in use')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'More for Hindi' }));
    expect(screen.getByRole('menuitem', { name: /Mark in use/ })).toBeInTheDocument();
    unmount();
    render(
      <ul>
        <SubjectRow subject={subject({ code: null })} />
      </ul>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
