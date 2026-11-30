import type { MonthlyReportRow } from '@school/shared';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '@/test/render';
import { MonthlyClassRow } from './MonthlyReportParts';

const row = (over: Partial<MonthlyReportRow> = {}): MonthlyReportRow => ({
  sectionId: 's1',
  className: 'Class 1',
  sectionName: 'A',
  students: 8,
  workingDays: 20,
  averagePercentage: 97.5,
  lowAttendance: 0,
  ...over,
});

const render = (r: MonthlyReportRow) =>
  renderRoutes(
    [
      {
        path: '/',
        element: (
          <ul>
            <MonthlyClassRow row={r} month="2026-11" />
          </ul>
        ),
      },
    ],
    { initialPath: '/' },
  );

describe('MonthlyClassRow', () => {
  it('shows class, students, average and students below 75%, linking to the register', () => {
    render(row());
    const link = screen.getByRole('link', { name: /^Class 1 – A/ });
    expect(link).toHaveAttribute('href', '/admin/attendance/register?sectionId=s1&month=2026-11');
    expect(link).toHaveTextContent('8 students · 20 day(s) marked');
    expect(screen.getByText('97.5%')).toHaveClass('bg-green-50');
    expect(link).toHaveTextContent('0 below 75%');
    expect(link).toHaveTextContent('Register');
  });

  it('highlights a low average and students below 75%; no attendance shows a dash', () => {
    const { unmount } = render(row({ averagePercentage: 70, lowAttendance: 3, students: 1 }));
    expect(screen.getByText('70%')).toHaveClass('bg-red-50');
    expect(screen.getByText('3')).toHaveClass('text-red-700');
    expect(screen.getByRole('link')).toHaveTextContent('1 student ·');
    unmount();
    render(row({ averagePercentage: null }));
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
