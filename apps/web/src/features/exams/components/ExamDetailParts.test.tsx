import type { ExamProgressRow } from '@school/shared';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '@/test/render';
import { MarksProgressCard } from './ExamDetailParts';

const row = (over: Partial<ExamProgressRow> = {}): ExamProgressRow => ({
  examSubjectId: 's1',
  subjectLabel: 'Hindi',
  sectionId: 'a',
  sectionLabel: 'Class 1 – A',
  teachers: ['Sunita Verma'],
  students: 8,
  notEntered: 0,
  draft: 0,
  submitted: 0,
  approved: 8,
  final: 0,
  ...over,
});

const render = (rows: ExamProgressRow[], status: 'MARKS_ENTRY' | 'FINALIZED' = 'MARKS_ENTRY') =>
  renderRoutes(
    [
      {
        path: '/',
        element: <MarksProgressCard examId="x1" status={status} rows={rows} loading={false} />,
      },
    ],
    { initialPath: '/' },
  );

describe('MarksProgressCard', () => {
  it('totals the entries, shows the approved share and links each row to its marks', () => {
    render([
      row(),
      row({
        examSubjectId: 's2',
        subjectLabel: 'Mathematics',
        approved: 0,
        notEntered: 5,
        draft: 3,
      }),
    ]);
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('Total entries').previousSibling).toHaveTextContent('16');
    expect(screen.getByText('Not entered', { selector: 'p' }).previousSibling).toHaveTextContent(
      '5',
    );
    expect(screen.getByRole('row', { name: 'Mathematics Class 1 – A' })).toHaveTextContent(
      'Sunita Verma',
    );
    expect(screen.getByRole('link', { name: 'Open marks entry' }).getAttribute('href')).toBe(
      '/admin/exams/x1/marks?subject=s2&section=a',
    );
  });

  it('points to submitted marks first and asks for approval', () => {
    render([row(), row({ examSubjectId: 's3', approved: 2, submitted: 6 })]);
    expect(screen.getByText(/6 entries submitted by teachers/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review marks' })).toHaveAttribute(
      'href',
      '/admin/exams/x1/marks?subject=s3&section=a',
    );
    expect(screen.getByRole('link', { name: 'Review' })).toBeInTheDocument();
  });

  it('offers View marks for a finalised exam', () => {
    render([row({ approved: 0, final: 8 })], 'FINALIZED');
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View marks' })).toBeInTheDocument();
  });
});
