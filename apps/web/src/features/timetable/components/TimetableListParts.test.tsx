import type { TimetableListItem } from '@school/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '@/test/render';
import { TimetableRow } from './TimetableListParts';

const item = (over: Partial<TimetableListItem> = {}): TimetableListItem => ({
  id: 't1',
  name: 'Regular timetable',
  status: 'PUBLISHED',
  effectiveFrom: '2026-04-01',
  effectiveTo: null,
  section: { id: 's1', className: 'Class 1', sectionName: 'A' },
  periods: 7,
  lessons: 36,
  ...over,
});

const render = (t: TimetableListItem) =>
  renderRoutes(
    [
      {
        path: '/',
        element: (
          <table>
            <tbody>
              <TimetableRow timetable={t} />
            </tbody>
          </table>
        ),
      },
    ],
    { initialPath: '/' },
  );

describe('TimetableRow', () => {
  it('shows section, name (opening the editor), effective dates, periods, lessons and status', async () => {
    render(item());
    const row = screen.getByRole('row', { name: 'Class 1 – A Regular timetable' });
    expect(row).toHaveTextContent('From 1 Apr 2026');
    expect(row).toHaveTextContent('7 periods36 lessons/week');
    expect(row).toHaveTextContent('Published');
    expect(screen.getByRole('link', { name: 'Regular timetable' })).toHaveAttribute(
      'href',
      '/admin/timetables/t1',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Class 1 – A' }));
    expect(screen.getByRole('menuitem', { name: /Open timetable/ })).toHaveAttribute(
      'href',
      '/admin/timetables/t1',
    );
  });

  it('shows a draft without dates', () => {
    render(item({ status: 'DRAFT', effectiveFrom: null, periods: 1, lessons: 0 }));
    const row = screen.getByRole('row');
    expect(row).toHaveTextContent('Draft');
    expect(row).toHaveTextContent('1 period0 lessons/week');
    expect(row).not.toHaveTextContent('From');
  });
});
