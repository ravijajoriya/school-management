import type { PayrollLineItem, PayrollRecordItem } from '@school/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { StaffPayCard } from './PayrollRunParts';

const line = (name: string, amount: number, deduction = false): PayrollLineItem => ({
  salaryComponentId: name,
  name,
  componentType: deduction ? 'DEDUCTION' : 'EARNING',
  amount,
  notes: null,
});

const record = (lines: PayrollLineItem[]): PayrollRecordItem => ({
  id: 'r1',
  employee: { id: 'e1', fullName: 'Anil Meena', employeeCode: 'EMP-05', designation: 'TGT' },
  gross: 42300,
  deductions: 4040,
  net: 38260,
  status: 'DRAFT',
  lines,
});

const render = (rec: PayrollRecordItem, props = {}) =>
  renderRoutes(
    [
      {
        path: '/',
        element: (
          <ul>
            <StaffPayCard record={rec} {...props} />
          </ul>
        ),
      },
    ],
    { initialPath: '/' },
  );

const standard = [
  line('Basic pay', 32000),
  line('Dearness allowance (DA)', 5500),
  line('House rent allowance (HRA)', 4800),
  line('Provident fund (PF)', 3840, true),
  line('Professional tax', 200, true),
];

describe('StaffPayCard', () => {
  it('shows the staff member, net pay and the salary heads, deductions in red', () => {
    render(record(standard));
    expect(screen.getByRole('heading', { name: 'Anil Meena' })).toBeInTheDocument();
    expect(screen.getByText('EMP-05 · TGT')).toBeInTheDocument();
    expect(screen.getAllByText('₹38,260')[0]).toBeInTheDocument();
    expect(screen.getByText('DA')).toBeInTheDocument();
    expect(screen.getByText('Prof. tax')).toBeInTheDocument();
    expect(screen.getByText('₹3,840')).toHaveClass('text-red-700');
  });

  it('opens to the full breakdown with Edit, Remove and Payslip', async () => {
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    render(record(standard), { onEdit, onRemove });
    expect(screen.queryByRole('button', { name: 'Edit Anil Meena' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show details for Anil Meena' }));
    expect(screen.getByText('Dearness allowance (DA)')).toBeInTheDocument();
    expect(screen.getByText('−₹200')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit Anil Meena' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove Anil Meena' }));
    expect(onEdit).toHaveBeenCalled();
    expect(onRemove).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: /Payslip/ })).toHaveAttribute(
      'href',
      '/admin/payroll/payslips/r1',
    );
  });

  it('sums anything past four heads into Others, and says when nothing is entered', () => {
    const { unmount } = render(
      record([
        ...standard,
        line('Conveyance allowance', 1000),
        line('Income tax (TDS)', 500, true),
      ]),
    );
    const others = screen.getByText('Others');
    // Professional tax −200, conveyance +1,000, TDS −500: ₹300 net.
    expect(others.nextElementSibling).toHaveTextContent('₹300');
    unmount();
    render(record([]));
    expect(screen.getByText('No amounts entered')).toBeInTheDocument();
  });
});
