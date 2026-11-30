import type { DailyReportRow } from '@school/shared';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '@/test/render';
import { DailyClassRow } from './DailyReportParts';

const row = (over: Partial<DailyReportRow> = {}): DailyReportRow => ({
  sectionId: 's1',
  className: 'Class 8',
  sectionName: 'A',
  classTeacher: 'Anil Meena',
  classTeacherOnLeave: false,
  total: 7,
  marked: 7,
  present: 6,
  absent: 1,
  late: 0,
  percentage: 86,
  ...over,
});

const render = (r: DailyReportRow) =>
  renderRoutes(
    [
      {
        path: '/',
        element: (
          <ul>
            <DailyClassRow row={r} date="2026-11-30" />
          </ul>
        ),
      },
    ],
    { initialPath: '/' },
  );

describe('DailyClassRow', () => {
  it('shows class, teacher, P / A / L counts and Marked (%), linking to the sheet', () => {
    render(row());
    const link = screen.getByRole('link', { name: /^Class 8 – A/ });
    expect(link).toHaveAttribute('href', '/admin/attendance?sectionId=s1&date=2026-11-30');
    expect(link).toHaveTextContent('Anil Meena');
    expect(link).toHaveTextContent('P6 present');
    expect(link).toHaveTextContent('A1 absent');
    expect(link).toHaveTextContent('L0 late');
    expect(link).toHaveTextContent('Marked (86%)');
  });

  it('shows Not marked, partly marked, no students and a teacher on leave', () => {
    const { unmount } = render(row({ marked: 0, present: 0, absent: 0, percentage: null }));
    expect(screen.getByText('Not marked')).toBeInTheDocument();
    unmount();
    const second = render(row({ marked: 3, classTeacherOnLeave: true }));
    expect(screen.getByText('3/7 marked')).toBeInTheDocument();
    expect(screen.getByText('On leave')).toBeInTheDocument();
    second.unmount();
    render(row({ total: 0, marked: 0, classTeacher: null }));
    expect(screen.getByText('No students')).toBeInTheDocument();
    expect(screen.getByText('No class teacher')).toBeInTheDocument();
  });
});
