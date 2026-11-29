import type { PaymentListItem } from '@school/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Receipt } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { PaymentCard } from './PaymentParts';

const payment = (over: Partial<PaymentListItem> = {}): PaymentListItem => ({
  id: 'p1',
  paymentNumber: 'PAY-1',
  receiptNumber: 'RCT/2026-27/00001',
  paymentDate: '2026-11-25',
  amountReceived: 3500,
  paymentMode: 'CASH',
  referenceNumber: null,
  bankName: null,
  chequeDate: null,
  chequeStatus: null,
  status: 'POSTED',
  notes: null,
  recordedBy: 'School Administrator',
  createdAt: '2026-11-25T05:00:00.000Z',
  student: {
    id: 's1',
    fullName: 'Aarav Mathur',
    admissionNumber: 'DEMO-0024',
    className: 'Class 5',
    sectionName: 'A',
  },
  allocations: [],
  ...over,
});

const render = (el: React.ReactElement) =>
  renderRoutes([{ path: '/', element: <ul>{el}</ul> }], { initialPath: '/' });

describe('PaymentCard', () => {
  it('shows receipt, date and recorder, status, student, amount and mode', () => {
    render(<PaymentCard payment={payment()} actions={[]} />);
    expect(screen.getByRole('link', { name: 'RCT/2026-27/00001' })).toHaveAttribute(
      'href',
      '/admin/fees/receipts/p1',
    );
    expect(screen.getByText('25 Nov 2026 · by School Administrator')).toBeInTheDocument();
    expect(screen.getByText('Posted')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Aarav Mathur' })).toHaveAttribute(
      'href',
      '/admin/fees/students/s1',
    );
    expect(screen.getByText('₹3,500')).toBeInTheDocument();
    expect(screen.getByText('Cash')).toBeInTheDocument();
  });

  it('shows the cheque number and clearance status, a quick action and the ⋮ menu', async () => {
    const onBounce = vi.fn();
    render(
      <PaymentCard
        payment={payment({
          paymentMode: 'CHEQUE',
          referenceNumber: '105698',
          chequeStatus: 'PENDING',
        })}
        actions={[{ label: 'Receipt', icon: Receipt, to: '/admin/fees/receipts/p1' }]}
        quickAction={{ label: 'Bounced', onClick: onBounce }}
      />,
    );
    expect(screen.getByText('Cheque')).toBeInTheDocument();
    expect(screen.getByText('105698')).toBeInTheDocument();
    expect(screen.getByText('Awaiting clearance')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Bounced/ }));
    expect(onBounce).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Actions for RCT/2026-27/00001' }));
    expect(screen.getByRole('menuitem', { name: /Receipt/ })).toBeInTheDocument();
  });

  it('strikes through the amount of a void payment', () => {
    render(<PaymentCard payment={payment({ status: 'VOID' })} actions={[]} />);
    expect(screen.getByText('Void')).toBeInTheDocument();
    expect(screen.getByText('₹3,500')).toHaveClass('line-through');
  });
});
