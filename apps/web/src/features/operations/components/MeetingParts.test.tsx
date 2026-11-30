import type { MeetingItem } from '@school/shared';
import { Phone } from 'lucide-react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { MeetingCard } from './MeetingParts';

const meeting = (over: Partial<MeetingItem> = {}): MeetingItem => ({
  id: 'm1',
  meetingAt: '2026-11-27T05:00:00.000Z',
  venue: 'Class 8 A',
  purpose: 'Maths progress',
  status: 'SCHEDULED',
  notes: null,
  student: {
    id: 's1',
    fullName: 'Harsh Khandelwal',
    admissionNumber: 'DEMO-1',
    className: 'Class 8',
    sectionName: 'A',
  },
  guardian: { fullName: 'Dinesh Khandelwal', phone: '9800205894' },
  teacher: { id: 't1', fullName: 'Anil Meena' },
  createdBy: 'Office',
  ...over,
});

const render = (element: React.ReactElement) =>
  renderRoutes([{ path: '/', element: <ul>{element}</ul> }], { initialPath: '/' });

describe('MeetingCard', () => {
  it('shows when, class, status, student, parent (tap to call), teacher and purpose', async () => {
    const onUpdate = vi.fn();
    render(
      <MeetingCard
        meeting={meeting()}
        onUpdate={onUpdate}
        menu={[{ label: 'Call parent', icon: Phone, href: 'tel:9800205894' }]}
      />,
    );
    expect(screen.getByRole('heading', { name: /27 Nov 2026/ })).toBeInTheDocument();
    // The venue that just repeats the class isn't shown twice.
    expect(screen.getByText('Class 8 – A')).toBeInTheDocument();
    expect(screen.getByText('Scheduled')).toHaveClass('bg-blue-100');
    expect(screen.getByText('Harsh Khandelwal')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /9800205894/ })).toHaveAttribute(
      'href',
      'tel:9800205894',
    );
    expect(screen.getByText('Anil Meena')).toBeInTheDocument();
    expect(screen.getByText('Maths progress')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Update meeting on/ }));
    expect(onUpdate).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /^More for meeting on/ }));
    expect(screen.getByRole('menuitem', { name: /Call parent/ })).toHaveAttribute(
      'href',
      'tel:9800205894',
    );
  });

  it('shows notes, Notes instead of Update once held, and hides the teacher for teachers', () => {
    render(
      <MeetingCard
        meeting={meeting({
          status: 'COMPLETED',
          notes: 'Agreed on extra practice.',
          venue: 'Library',
        })}
        showTeacher={false}
        onUpdate={() => {}}
      />,
    );
    expect(screen.getByText('Class 8 – A · Library')).toBeInTheDocument();
    expect(screen.getByText('Agreed on extra practice.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Notes for meeting on/ })).toHaveTextContent(
      'Notes',
    );
    expect(screen.queryByText('Teacher')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^More for/ })).not.toBeInTheDocument();
  });
});
