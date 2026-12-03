import type { StrengthReport } from '@school/shared';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Users } from 'lucide-react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ClassStrengthReport, ReportDownloadCard } from './ReportsParts';

const can = vi.fn(() => true);
vi.mock('@/features/auth/auth-context', () => ({ useAuth: () => ({ can }) }));
const downloadExport = vi.fn(() => Promise.resolve());
vi.mock('../reports-api', () => ({
  downloadExport: (...args: unknown[]) => downloadExport(...(args as [])),
  blobErrorMessage: () => Promise.resolve('Download failed'),
}));

const row = (over: Partial<StrengthReport['rows'][number]>) => ({
  sectionId: 's1',
  className: 'Class 1',
  sectionName: 'A',
  classTeacher: 'Sunita Verma',
  capacity: 40,
  boys: 5,
  girls: 3,
  other: 0,
  total: 8,
  newAdmissions: 1,
  left: 0,
  transport: 3,
  ...over,
});

const report: StrengthReport = {
  academicYear: { id: 'y1', name: '2026-2027' },
  rows: [
    row({}),
    row({ sectionId: 's2', className: 'Class 5', capacity: null, total: 7, boys: 4, girls: 3 }),
  ],
  totals: { boys: 9, girls: 6, other: 0, total: 15, newAdmissions: 2, left: 1, transport: 6 },
};

beforeEach(() => {
  can.mockReturnValue(true);
  downloadExport.mockClear();
});

describe('ClassStrengthReport', () => {
  it('shows each section as a card with every figure, and the totals', () => {
    render(<ClassStrengthReport report={report} loading={false} yearId="y1" />);
    expect(screen.getByRole('heading', { name: 'Class strength – 2026-2027' })).toBeVisible();
    const cards = within(screen.getByRole('list', { name: 'Class strength by section' }));
    const first = cards.getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('Class 1 – A');
    expect(first).toHaveTextContent('Class teacher: Sunita Verma');
    for (const label of [
      'Total',
      'Capacity',
      'Joined',
      'Left',
      'Transport',
      'Boys',
      'Girls',
      'Other',
    ])
      expect(within(first).getByText(label)).toBeInTheDocument();
    // Capacity total adds up the sections that have one.
    expect(screen.getByText('Totals').parentElement).toHaveTextContent(/Students15Capacity40/);
  });

  it('keeps the full table (with class teacher, boys, girls and other) for wide screens', () => {
    render(<ClassStrengthReport report={report} loading={false} yearId="y1" />);
    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Class teacher' })).toBeInTheDocument();
    expect(
      within(table).getByRole('row', { name: /Class 1 – A Sunita Verma 5 3 0 8 40 1 0 3/ }),
    ).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /^Total\b.*\b15\b/ })).toHaveTextContent('15');
  });

  it('says so when the year has no sections', () => {
    render(<ClassStrengthReport report={{ ...report, rows: [] }} loading={false} yearId="y1" />);
    expect(screen.getByText('No sections in this year')).toBeInTheDocument();
  });
});

describe('ReportDownloadCard', () => {
  it('downloads with the given parameters, blocks a second click, and confirms', async () => {
    let finish!: () => void;
    downloadExport.mockImplementationOnce(() => new Promise<void>((r) => (finish = r)));
    render(
      <ul>
        <ReportDownloadCard
          report="payments"
          title="Payments & receipts"
          note="Receipts in the selected period"
          icon={Users}
          tone="purple"
          params={{ from: '2026-12-01', to: '2026-12-04' }}
        />
      </ul>,
    );
    expect(screen.getByRole('heading', { name: 'Payments & receipts' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Excel' }));
    expect(downloadExport).toHaveBeenCalledWith('payments', 'xlsx', {
      from: '2026-12-01',
      to: '2026-12-04',
    });
    expect(screen.getByRole('button', { name: /CSV/ })).toBeDisabled();
    finish();
    expect(await screen.findByRole('status')).toHaveTextContent('Downloaded');
    expect(screen.getByRole('button', { name: /CSV/ })).toBeEnabled();
  });

  it('hides the buttons without the report permission', () => {
    can.mockReturnValue(false);
    render(
      <ul>
        <ReportDownloadCard report="staff" title="Staff" icon={Users} tone="blue" />
      </ul>,
    );
    expect(screen.queryByRole('button', { name: /CSV/ })).not.toBeInTheDocument();
  });
});
