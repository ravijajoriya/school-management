import type { TeacherAssignmentItem } from '@school/shared';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ClassAssignmentsCard } from './AssignmentParts';

const a = (
  id: string,
  section: string,
  subject: string,
  teacher: string,
): TeacherAssignmentItem => ({
  id,
  academicYearId: 'y1',
  employee: { id: `e-${teacher}`, fullName: teacher, employeeCode: 'EMP-01' },
  section: { id: `s-${section}`, name: section, classId: 'c1', className: 'Class 1' },
  classSubjectId: `cs-${subject}`,
  subject: { id: `sub-${subject}`, name: subject },
  createdAt: '2026-04-01T00:00:00.000Z',
});

const items = [
  a('1', 'A', 'Hindi', 'Sunita Verma'),
  a('2', 'A', 'English', 'Pooja Joshi'),
  a('3', 'B', 'Mathematics', 'Mahesh Gupta'),
];

describe('ClassAssignmentsCard', () => {
  it('shows the section count, and when open, tabs per section with subjects and teachers', async () => {
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    render(
      <ul>
        <ClassAssignmentsCard
          className="Class 1"
          assignments={items}
          open
          onToggle={() => {}}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      </ul>,
    );
    expect(screen.getByRole('button', { name: /^Class 1/ })).toHaveTextContent('2 sections');
    const listA = screen.getByRole('list', { name: 'Class 1 – A subjects' });
    expect(
      within(listA)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([expect.stringContaining('English'), expect.stringContaining('Hindi')]);
    expect(listA).toHaveTextContent('Pooja Joshi (EMP-01)');
    await userEvent.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.getByRole('list', { name: 'Class 1 – B subjects' })).toHaveTextContent(
      'Mathematics',
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Change teacher for Mathematics in Class 1 B' }),
    );
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: '3' }));
    await userEvent.click(screen.getByRole('button', { name: /^Remove Mahesh Gupta/ }));
    expect(onRemove).toHaveBeenCalled();
  });

  it('stays closed until opened; one section has no tabs; read-only has no buttons', async () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <ul>
        <ClassAssignmentsCard
          className="Class 1"
          assignments={items.slice(0, 2)}
          open={false}
          onToggle={onToggle}
        />
      </ul>,
    );
    const toggle = screen.getByRole('button', { name: /^Class 1/ });
    expect(toggle).toHaveTextContent('1 section');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(onToggle).toHaveBeenCalled();
    rerender(
      <ul>
        <ClassAssignmentsCard
          className="Class 1"
          assignments={items.slice(0, 2)}
          open
          onToggle={onToggle}
        />
      </ul>,
    );
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Change teacher/ })).not.toBeInTheDocument();
  });
});
