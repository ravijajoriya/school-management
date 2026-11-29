import type { SectionResults } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ClassRankCard, ResultStats, SubjectPerformanceCard } from './ResultsParts';

const student = (
  name: string,
  rank: number | null,
  percentage: number,
): SectionResults['students'][number] => ({
  enrolmentId: name,
  studentId: name,
  rollNumber: null,
  fullName: name,
  subjects: [],
  obtained: percentage,
  max: 100,
  percentage,
  grade: null,
  result: rank === null ? 'FAIL' : 'PASS',
  division: null,
  rank,
});

describe('ClassRankCard', () => {
  it('lists the top three by rank and opens all ranks', async () => {
    const onViewAll = vi.fn();
    render(
      <ClassRankCard
        students={[
          student('Harsh Jain', 4, 81),
          student('Parth Choudhary', 3, 93.5),
          student('Kabir Mathur', null, 30),
          student('Vivaan Verma', 1, 95.5),
          student('Ishaan Kumawat', 2, 94.5),
        ]}
        onViewAll={onViewAll}
      />,
    );
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual(['1Vivaan Verma95.5%', '2Ishaan Kumawat94.5%', '3Parth Choudhary93.5%']);
    await userEvent.click(screen.getByRole('button', { name: /View all ranks/ }));
    expect(onViewAll).toHaveBeenCalled();
  });

  it('explains when nobody has a rank yet', () => {
    render(<ClassRankCard students={[student('Kabir Mathur', null, 30)]} onViewAll={vi.fn()} />);
    expect(screen.getByText(/No ranks yet/)).toBeInTheDocument();
  });
});

describe('ResultStats', () => {
  it('shows students, passed, failed, pass % and class average', () => {
    render(
      <ResultStats
        overall={{
          students: 8,
          passed: 7,
          failed: 1,
          incomplete: 0,
          passPercent: 87.5,
          average: 81.5,
        }}
      />,
    );
    for (const [value, label] of [
      ['8', 'Students'],
      ['7', 'Passed'],
      ['1', 'Failed'],
      ['87.5%', 'Pass %'],
      ['81.5%', 'Class average'],
    ])
      expect(screen.getByText(label).previousSibling).toHaveTextContent(value);
  });
});

describe('SubjectPerformanceCard', () => {
  const subjects: SectionResults['subjects'] = [
    {
      classSubjectId: 'h',
      subjectName: 'Hindi',
      appeared: 8,
      passed: 8,
      passPercent: 100,
      average: 76.25,
      highest: 92,
      lowest: 54,
      gradeDistribution: { A1: 2, B1: 6 },
    },
  ];

  it('shows appeared, average and pass %; the full view adds highest, lowest and grades', () => {
    const { unmount } = render(<SubjectPerformanceCard subjects={subjects} />);
    expect(screen.getByRole('row', { name: /Hindi/ })).toHaveTextContent('Hindi876.25100%');
    expect(screen.queryByText('Highest')).not.toBeInTheDocument();
    unmount();
    render(<SubjectPerformanceCard subjects={subjects} full />);
    expect(screen.getByRole('row', { name: /Hindi/ })).toHaveTextContent('9254A1: 2 · B1: 6');
  });
});
