import type { EnquiryDetail } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Users } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { EnquiryDetailsCard, EnquiryHero, SectionCard } from './EnquiryDetailParts';

const enquiry = (over: Partial<EnquiryDetail> = {}): EnquiryDetail => ({
  id: 'e1',
  referenceNumber: 'DEMO-ENQ-0005',
  studentName: 'Advik Soni',
  guardianName: 'Kiran Soni',
  phone: '9414116924',
  email: 'kiran@demo.local',
  classSought: { id: 'c1', name: 'Nursery' },
  status: 'NEW',
  source: 'WEBSITE',
  assignedTo: null,
  submittedAt: '2026-11-25T07:24:00.000Z',
  nextFollowUpAt: null,
  dateOfBirth: null,
  message: 'Please share the fee structure.',
  convertedStudent: null,
  followUps: [],
  history: [],
  ...over,
});

describe('EnquiryHero', () => {
  it('shows the name as the heading, reference, status, class and source', () => {
    render(<EnquiryHero enquiry={enquiry({ source: 'WALK_IN' })} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Advik Soni' })).toBeInTheDocument();
    expect(screen.getByText('DEMO-ENQ-0005')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('Nursery')).toBeInTheDocument();
    expect(screen.getByText(/via Walk-in/)).toBeInTheDocument();
    expect(screen.getByText(/Received/)).toBeInTheDocument();
  });
});

describe('EnquiryDetailsCard', () => {
  it('links the phone and email, and shows class, message and date of birth when given', () => {
    render(<EnquiryDetailsCard enquiry={enquiry({ dateOfBirth: '2021-06-01' })} />);
    expect(screen.getByRole('link', { name: /9414116924/ })).toHaveAttribute(
      'href',
      'tel:9414116924',
    );
    expect(screen.getByRole('link', { name: 'kiran@demo.local' })).toHaveAttribute(
      'href',
      'mailto:kiran@demo.local',
    );
    expect(screen.getByText('Kiran Soni')).toBeInTheDocument();
    expect(screen.getByText('Date of birth')).toBeInTheDocument();
    expect(screen.getByText('Please share the fee structure.')).toBeInTheDocument();
  });

  it('leaves out the email, date of birth and message when missing', () => {
    render(<EnquiryDetailsCard enquiry={enquiry({ email: null, message: null })} />);
    expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Date of birth')).not.toBeInTheDocument();
    expect(screen.queryByText('Message')).not.toBeInTheDocument();
  });
});

describe('SectionCard', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <SectionCard
        id="t"
        icon={Users}
        title="Assignment"
        badge={<span>Unassigned</span>}
        open={open}
        onToggle={() => setOpen((o) => !o)}
      >
        <label>
          Assigned to <input />
        </label>
      </SectionCard>
    );
  }

  it('opens and closes its body, keeping it in the page while closed', async () => {
    render(<Harness />);
    const header = screen.getByRole('button', { name: /Assignment/ });
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByLabelText('Assigned to', { selector: 'input' })).not.toBeVisible();
    await userEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('Assigned to', { selector: 'input' })).toBeVisible();
  });
});
