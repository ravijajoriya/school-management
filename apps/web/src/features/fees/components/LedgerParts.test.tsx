import type { DueItem, PaymentListItem, StudentLedger } from '@school/shared';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { matchesPaymentFilter } from '../ledger-filters';
import { DuesTable, LedgerStatement } from './LedgerParts';

const due = (over: Partial<DueItem> = {}): DueItem => ({
  id: 'd1',
  feeHead: { id: 'h1', code: 'TUITION', name: 'Tuition fee' },
  description: 'Tuition fee — Q1',
  amountDue: 3000,
  dueDate: '2026-04-15',
  status: 'PAID',
  fines: 0,
  reductions: 0,
  paid: 3000,
  balance: 0,
  overdue: false,
  fromStructure: true,
  adjustments: [],
  canDelete: false,
  ...over,
});

const payment = (over: Partial<PaymentListItem> = {}): PaymentListItem => ({
  id: 'p1',
  paymentNumber: 'PAY-1',
  receiptNumber: 'RCT/1',
  paymentDate: '2026-04-18',
  amountReceived: 3000,
  paymentMode: 'CASH',
  referenceNumber: null,
  bankName: null,
  chequeDate: null,
  chequeStatus: null,
  status: 'POSTED',
  notes: null,
  recordedBy: 'Office',
  createdAt: '2026-04-18T05:00:00.000Z',
  student: {
    id: 's1',
    fullName: 'Arjun Meena',
    admissionNumber: 'DEMO-0015',
    className: 'Class 1',
    sectionName: 'B',
  },
  allocations: [{ dueId: 'd1', description: 'Tuition fee — Q1', amount: 3000 }],
  ...over,
});

describe('DuesTable', () => {
  it('shows billed, paid and balance with the status for screen readers, and opens details', async () => {
    const onOpen = vi.fn();
    const q2 = due({
      id: 'd2',
      description: 'Tuition fee — Q2',
      status: 'OPEN',
      paid: 0,
      balance: 3100,
      fines: 100,
      overdue: true,
    });
    render(<DuesTable dues={[due(), q2]} onOpen={onOpen} />);
    expect(screen.getByRole('row', { name: 'Tuition fee — Q1' })).toHaveTextContent('Paid');
    const row = screen.getByRole('row', { name: 'Tuition fee — Q2' });
    expect(row).toHaveTextContent('Adjusted +₹100');
    expect(row).toHaveTextContent('overdue');
    expect(row).toHaveTextContent('Unpaid');
    await userEvent.click(
      within(row).getByRole('button', { name: 'Details for Tuition fee — Q2' }),
    );
    expect(onOpen).toHaveBeenCalledWith(q2);
  });
});

describe('LedgerStatement', () => {
  it('lists charges, fines, concessions and posted payments by date with a running balance', () => {
    const ledger = {
      totals: { billed: 6000, fines: 100, reductions: 500, paid: 3000, balance: 2600, overdue: 0 },
      dues: [
        due(),
        due({
          id: 'd2',
          description: 'Tuition fee — Q2',
          dueDate: '2026-07-15',
          adjustments: [
            {
              id: 'a1',
              adjustmentType: 'CONCESSION',
              amount: 500,
              reason: 'Sibling',
              approvedBy: 'Principal',
              effectiveDate: '2026-07-01',
            },
            {
              id: 'a2',
              adjustmentType: 'FINE',
              amount: 100,
              reason: 'Late',
              approvedBy: 'Office',
              effectiveDate: '2026-08-01',
            },
          ] as DueItem['adjustments'],
        }),
      ],
      payments: [payment(), payment({ id: 'p2', status: 'VOID', amountReceived: 999 })],
    } as unknown as StudentLedger;
    render(<LedgerStatement ledger={ledger} />);
    const balances = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.lastElementChild?.textContent);
    // Q1 billed, paid, concession (dated before Q2 is billed), Q2 billed, late fine.
    expect(balances).toEqual(['₹3,000', '₹0', '-₹500', '₹2,500', '₹2,600']);
    expect(screen.queryByText('₹999')).not.toBeInTheDocument();
    expect(screen.getByText('Balance now').parentElement).toHaveTextContent('₹2,600');
  });
});

describe('matchesPaymentFilter', () => {
  it('splits received, pending cheques and void / reversed', () => {
    const cheque = payment({ paymentMode: 'CHEQUE', chequeStatus: 'PENDING' });
    const voided = payment({ status: 'VOID' });
    expect(matchesPaymentFilter(cheque, 'pending')).toBe(true);
    expect(matchesPaymentFilter(payment(), 'pending')).toBe(false);
    expect(matchesPaymentFilter(voided, 'cancelled')).toBe(true);
    expect(matchesPaymentFilter(voided, 'posted')).toBe(false);
    expect(matchesPaymentFilter(voided, 'all')).toBe(true);
  });
});
