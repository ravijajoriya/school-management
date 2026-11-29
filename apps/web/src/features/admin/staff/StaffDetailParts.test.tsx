import type { EmployeeDetail } from '@school/shared';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BasicInfoCard, ThisYearCard } from './StaffDetailParts';

const employee = (over: Partial<EmployeeDetail> = {}): EmployeeDetail => ({
  id: 'e1',
  employeeCode: 'DEMO-EMP-05',
  firstName: 'Anil',
  lastName: 'Meena',
  fullName: 'Anil Meena',
  designation: 'TGT Mathematics',
  department: 'Mathematics',
  email: 'anil.meena@demo.local',
  phone: '9829010685',
  employmentType: 'FULL_TIME',
  status: 'ACTIVE',
  user: null,
  roles: [],
  licenceNumber: null,
  licenceExpiry: null,
  onLeave: null,
  dateOfBirth: '1985-06-15',
  joiningDate: '2015-07-01',
  documents: [],
  assignments: [
    { subject: 'Mathematics', sectionLabel: 'Class 5 – A' },
    { subject: 'Computer Science', sectionLabel: 'Class 8 – A' },
  ],
  classTeacherOf: ['Class 8 – A'],
  ...over,
});

describe('BasicInfoCard', () => {
  it('shows code, employment, phone, department, joined, email and date of birth', () => {
    render(<BasicInfoCard employee={employee()} />);
    expect(screen.getByText('DEMO-EMP-05')).toBeInTheDocument();
    expect(screen.getByText('Full time')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '9829010685' })).toHaveAttribute(
      'href',
      'tel:9829010685',
    );
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('1 Jul 2015')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'anil.meena@demo.local' })).toHaveAttribute(
      'href',
      'mailto:anil.meena@demo.local',
    );
    expect(screen.getByText('15 Jun 1985')).toBeInTheDocument();
    expect(screen.queryByText('Driving licence')).not.toBeInTheDocument();
  });

  it('adds the driving licence when there is one', () => {
    render(
      <BasicInfoCard
        employee={employee({ licenceNumber: 'RJ14 20190012345', licenceExpiry: '2027-03-31' })}
      />,
    );
    expect(screen.getByText('Driving licence')).toBeInTheDocument();
    expect(screen.getByText(/valid until 31 Mar 2027/)).toBeInTheDocument();
  });
});

describe('ThisYearCard', () => {
  it('lists the class-teacher role first, then subjects', () => {
    render(<ThisYearCard employee={employee()} />);
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual([
      'Class teacher of Class 8 – A',
      'Mathematics — Class 5 – A',
      'Computer Science — Class 8 – A',
    ]);
  });

  it('says when there are no assignments', () => {
    render(<ThisYearCard employee={employee({ assignments: [], classTeacherOf: [] })} />);
    expect(screen.getByText('No teaching assignments in the current year.')).toBeInTheDocument();
  });
});
