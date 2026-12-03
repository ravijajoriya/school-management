import type { ClassStructure } from '@school/shared';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ClassCard } from './ClassParts';

const cls = (over: Partial<ClassStructure> = {}): ClassStructure => ({
  class: { id: 'c1', name: 'Class 1', levelOrder: 4 },
  sections: [
    {
      id: 's1',
      academicYearId: 'y1',
      classId: 'c1',
      className: 'Class 1',
      name: 'A',
      roomLabel: 'Room 101',
      capacity: 40,
      classTeacher: { id: 't1', fullName: 'Sunita Verma' },
      isActive: true,
      studentCount: 8,
    },
    {
      id: 's2',
      academicYearId: 'y1',
      classId: 'c1',
      className: 'Class 1',
      name: 'B',
      roomLabel: null,
      capacity: null,
      classTeacher: null,
      isActive: true,
      studentCount: 0,
    },
  ],
  subjects: [
    { subject: { name: 'English' } },
    { subject: { name: 'Hindi' } },
  ] as ClassStructure['subjects'],
  ...over,
});

describe('ClassCard', () => {
  it('shows the class, its subjects and, when open, counts and a section table with actions', async () => {
    const onEditSection = vi.fn();
    const onRollNumbers = vi.fn();
    render(
      <ul>
        <ClassCard
          cls={cls()}
          open
          onToggle={() => {}}
          onSubjects={() => {}}
          onAddSection={() => {}}
          onEditSection={onEditSection}
          onDeleteSection={() => {}}
          onRollNumbers={onRollNumbers}
        />
      </ul>,
    );
    expect(screen.getByRole('heading', { name: 'Class 1' })).toBeInTheDocument();
    expect(screen.getByText('Subjects: English, Hindi')).toBeInTheDocument();
    const counts = screen.getByText('Capacity').closest('div')!.parentElement!;
    expect(counts).toHaveTextContent('40Capacity');
    expect(screen.getByText('Enrolments').previousElementSibling).toHaveTextContent('8');
    const rowA = screen.getByRole('row', { name: /Sunita Verma/ });
    expect(rowA).toHaveTextContent('Room 101');
    expect(rowA).toHaveTextContent('8 / 40');
    await userEvent.click(within(rowA).getByRole('button', { name: 'Actions for Class 1 A' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Roll numbers/ }));
    expect(onRollNumbers).toHaveBeenCalled();
    // No roll numbers for an empty section.
    const rowB = screen.getAllByRole('row')[2];
    await userEvent.click(within(rowB).getByRole('button', { name: 'Actions for Class 1 B' }));
    expect(screen.queryByRole('menuitem', { name: /Roll numbers/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: /Edit section/ }));
    expect(onEditSection).toHaveBeenCalledWith(expect.objectContaining({ name: 'B' }));
  });

  it('collapsed: shows Subjects and + Section, and toggles; read-only hides the buttons', async () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <ul>
        <ClassCard
          cls={cls({ sections: [], subjects: [] })}
          open={false}
          onToggle={onToggle}
          onSubjects={() => {}}
          onAddSection={() => {}}
        />
      </ul>,
    );
    expect(screen.getByText('No subjects set')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add section to Class 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Class 1/ }));
    expect(onToggle).toHaveBeenCalled();
    rerender(
      <ul>
        <ClassCard cls={cls()} open={false} onToggle={onToggle} />
      </ul>,
    );
    expect(screen.queryByRole('button', { name: /Add section/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Subjects for/ })).not.toBeInTheDocument();
  });
});
