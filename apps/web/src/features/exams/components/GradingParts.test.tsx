import type { GradingScaleItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ScaleCard } from './GradingParts';

const scale = (over: Partial<GradingScaleItem> = {}): GradingScaleItem => ({
  id: 'g1',
  name: 'CBSE 5-point',
  academicYear: { id: 'y1', name: '2026-2027' },
  class: null,
  isActive: true,
  locked: false,
  bands: [
    { minPercentage: 91, maxPercentage: 100, gradeLabel: 'A1', remark: 'Outstanding' },
    { minPercentage: 33, maxPercentage: 40.99, gradeLabel: 'D', remark: 'Pass' },
    { minPercentage: 0, maxPercentage: 32.99, gradeLabel: 'E', remark: null },
  ],
  ...over,
});

describe('ScaleCard', () => {
  it('shows name, year · classes and Active, and opens to its bands with an Edit button', async () => {
    const onEdit = vi.fn();
    render(<ScaleCard scale={scale()} defaultOpen={false} onEdit={onEdit} />);
    const toggle = screen.getByRole('button', { name: /CBSE 5-point/ });
    expect(toggle).toHaveTextContent('2026-2027 · All classes');
    expect(toggle).toHaveTextContent('Active');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(screen.getByRole('row', { name: /A1/ })).toHaveTextContent('91 – 100%Outstanding');
    expect(screen.getByText('D')).toHaveClass('bg-violet-100');
    expect(screen.getByRole('row', { name: /E/ })).toHaveTextContent('—');
    await userEvent.click(screen.getByRole('button', { name: /Edit scale/ }));
    expect(onEdit).toHaveBeenCalled();
  });

  it('marks a locked scale and offers no Edit; inactive scales say so', () => {
    const { unmount } = render(<ScaleCard scale={scale({ locked: true })} defaultOpen />);
    expect(screen.getByText('Locked')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit scale/ })).not.toBeInTheDocument();
    unmount();
    render(<ScaleCard scale={scale({ isActive: false })} defaultOpen />);
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });
});
