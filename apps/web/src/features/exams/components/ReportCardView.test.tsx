import type { ReportCard } from '@school/shared';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GradePill, ReportCardView } from './ReportCardView';

const subject = (
  name: string,
  obtained: number,
  grade: string,
  components: ReportCard['result']['subjects'][number]['components'] = [
    { name: null, max: 25, pass: 8.25, obtained, absent: false, passed: obtained >= 8.25 },
  ],
): ReportCard['result']['subjects'][number] => ({
  classSubjectId: name,
  subjectName: name,
  optional: false,
  components,
  obtained,
  max: components.reduce((a, c) => a + c.max, 0),
  percentage: obtained * 4,
  grade,
  passed: components.every((c) => c.passed),
  missing: false,
});

const card = (over: Partial<ReportCard> = {}): ReportCard => ({
  school: { name: 'Rajasthan Public School', address: 'Jaipur', phone: '', email: '' },
  exam: { id: 'x1', name: 'Unit Test 1', examType: 'UNIT_TEST', status: 'FINALIZED', final: true },
  student: {
    name: 'Harsh Jain',
    admissionNumber: 'DEMO-0002',
    dateOfBirth: '2020-03-28',
    guardianName: 'Rakesh Jain',
  },
  enrolment: { className: 'Class 1', sectionName: 'A', rollNumber: '1', academicYear: '2026-2027' },
  classTeacher: 'Sunita Verma',
  result: {
    enrolmentId: 'e1',
    studentId: 's1',
    rollNumber: '1',
    fullName: 'Harsh Jain',
    subjects: [
      subject('Hindi', 20.5, 'A2'),
      subject('Science', 41, 'B1', [
        { name: 'Theory', max: 35, pass: 11.55, obtained: 26, absent: false, passed: true },
        { name: 'Practical', max: 15, pass: 4.95, obtained: null, absent: true, passed: false },
      ]),
    ],
    obtained: 61.5,
    max: 75,
    percentage: 82,
    grade: 'A2',
    result: 'PASS',
    division: 'First division',
    rank: 6,
  },
  sectionSize: 8,
  attendance: { present: 18, marked: 20, percentage: 90 },
  ...over,
});

describe('ReportCardView', () => {
  it('shows the school, exam, student, marks, totals, summary and signatures', () => {
    render(<ReportCardView card={card()} />);
    expect(screen.getByRole('heading', { name: 'Report card' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Unit Test 1 (Unit test) · 2026-2027' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Class 1 – A · Roll 1')).toBeInTheDocument();
    expect(screen.getByText('28 Mar 2020')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Hindi/ })).toHaveTextContent('20.5 / 25');
    // Components each get a line; an absence shows AB in red.
    expect(screen.getByText('Practical AB / 15')).toHaveClass('text-red-700');
    expect(screen.getByRole('row', { name: /^Total / })).toHaveTextContent('61.5 / 75');
    expect(screen.getByText('First division')).toBeInTheDocument();
    expect(screen.getByText('6 of 8')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('18/20 days')).toBeInTheDocument();
    expect(screen.getByText('Sunita Verma')).toBeInTheDocument();
    expect(screen.queryByText(/Provisional/)).not.toBeInTheDocument();
  });

  it('flags provisional results and shows Fail without a rank', () => {
    render(
      <ReportCardView
        card={card({
          exam: { ...card().exam, status: 'MARKS_ENTRY', final: false },
          result: { ...card().result, result: 'FAIL', rank: null, division: null },
          attendance: null,
        })}
      />,
    );
    expect(screen.getByText(/Provisional/)).toBeInTheDocument();
    expect(screen.getByText('Fail')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(2);
  });
});

describe('GradePill', () => {
  it('colours A green, B blue, C amber and lower grades red', () => {
    render(
      <>
        <GradePill grade="A1" />
        <GradePill grade="B2" />
        <GradePill grade="C1" />
        <GradePill grade="E" />
      </>,
    );
    expect(screen.getByText('A1')).toHaveClass('bg-green-100');
    expect(screen.getByText('B2')).toHaveClass('bg-blue-100');
    expect(screen.getByText('C1')).toHaveClass('bg-amber-100');
    expect(screen.getByText('E')).toHaveClass('bg-red-100');
  });
});
