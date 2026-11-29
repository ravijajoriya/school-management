import type { ExaminationItem } from '@school/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderRoutes } from '@/test/render';
import { ClassExamsCard, ExamRow } from './ExamListParts';

const exam = (over: Partial<ExaminationItem> = {}): ExaminationItem => ({
  id: 'x1',
  academicYear: { id: 'y1', name: '2026-2027' },
  class: { id: 'c1', name: 'Class 1' },
  name: 'Half-yearly',
  examType: 'HALF_YEARLY',
  startDate: '2026-11-22',
  endDate: '2026-12-01',
  status: 'MARKS_ENTRY',
  gradingScale: null,
  subjects: Array.from({ length: 4 }, () => ({}) as ExaminationItem['subjects'][number]),
  progress: { expected: 64, entered: 10, approved: 0 },
  ...over,
});

const render = (element: React.ReactElement) =>
  renderRoutes([{ path: '/', element }], { initialPath: '/' });

describe('ExamRow', () => {
  it('shows name, compact dates, papers, marks progress and status, linking to the exam', async () => {
    render(
      <ul>
        <ExamRow exam={exam()} />
      </ul>,
    );
    expect(screen.getByRole('link', { name: 'Half-yearly' })).toHaveAttribute(
      'href',
      '/admin/exams/x1',
    );
    expect(screen.getByText(/22 Nov – 1 Dec 2026/)).toBeInTheDocument();
    expect(screen.getByText('4 papers')).toBeInTheDocument();
    expect(screen.getByText('0/64 marks approved')).toBeInTheDocument();
    expect(screen.getByText('Marks entry open')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Half-yearly' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: /Results/ })).toHaveAttribute(
      'href',
      '/admin/exams/x1/results',
    );
  });

  it('hides progress and Results for a draft exam without dates', async () => {
    render(
      <ul>
        <ExamRow exam={exam({ status: 'DRAFT', startDate: null, endDate: null })} />
      </ul>,
    );
    expect(screen.getByText(/Dates not set/)).toBeInTheDocument();
    expect(screen.queryByText(/marks approved/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Half-yearly' }));
    expect(screen.queryByRole('menuitem', { name: /Results/ })).not.toBeInTheDocument();
  });
});

describe('ClassExamsCard', () => {
  it('shows the class and exam count, and collapses / expands its exams', async () => {
    render(
      <ClassExamsCard
        className="Class 8"
        exams={[exam(), exam({ id: 'x2', name: 'Unit Test 1', status: 'FINALIZED' })]}
        defaultOpen={false}
      />,
    );
    const toggle = screen.getByRole('button', { name: /Class 8/ });
    expect(toggle).toHaveTextContent('2 exams');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Unit Test 1' })).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Unit Test 1' })).toBeVisible();
    expect(screen.getByText('Finalised')).toBeInTheDocument();
  });
});
