import type { VehicleItem } from '@school/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { VehicleCard } from './VehicleParts';

const vehicle = (over: Partial<VehicleItem> = {}): VehicleItem => ({
  id: 'v1',
  registrationNumber: 'RJ14 PB 4521',
  vehicleType: 'Bus',
  capacity: 40,
  insuranceExpiry: '2027-06-13',
  permitExpiry: '2026-12-13',
  status: 'ACTIVE',
  notes: null,
  driver: {
    id: 'd1',
    fullName: 'Bhanwar Singh',
    phone: '9829011370',
    licenceNumber: 'RJ14 1',
    licenceExpiry: '2029-05-13',
    licenceStatus: 'OK',
  },
  conductor: { id: 'c1', fullName: 'Gopal Saini', phone: '9829011644' },
  routes: [],
  documentsDue: true,
  crewMissing: false,
  lastService: null,
  nextServiceKm: 48410,
  nextServiceDate: '2027-04-09',
  serviceDue: false,
  ...over,
});

const render = (v: VehicleItem, onEdit?: () => void) =>
  renderRoutes(
    [
      {
        path: '/',
        element: (
          <ul>
            <VehicleCard vehicle={v} onEdit={onEdit} />
          </ul>
        ),
      },
    ],
    { initialPath: '/' },
  );

describe('VehicleCard', () => {
  it('shows the vehicle, crew with phones, next service, documents and alerts', async () => {
    const onEdit = vi.fn();
    render(vehicle(), onEdit);
    expect(screen.getByRole('link', { name: 'RJ14 PB 4521' })).toHaveAttribute(
      'href',
      '/admin/transport/vehicles/v1',
    );
    expect(screen.getByText('Bus · 40 seats')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '9829011370' })).toHaveAttribute(
      'href',
      'tel:9829011370',
    );
    expect(screen.getByText('Gopal Saini')).toBeInTheDocument();
    expect(screen.getByText('At 48,410 km')).toBeInTheDocument();
    expect(screen.getByText('By 9 Apr 2027')).toBeInTheDocument();
    expect(screen.getByText('13 Jun 2027')).toBeInTheDocument();
    expect(screen.getByText('Permit 13 Dec 2026')).toBeInTheDocument();
    const status = within(screen.getByRole('list', { name: 'Status' }));
    expect(status.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Active',
      'Renewal due',
    ]);
    await userEvent.click(screen.getByRole('button', { name: 'Edit RJ14 PB 4521' }));
    expect(onEdit).toHaveBeenCalled();
  });

  it('flags missing crew, licence and service, and hides Edit without permission', () => {
    render(
      vehicle({
        vehicleType: 'Van',
        conductor: null,
        crewMissing: true,
        documentsDue: false,
        serviceDue: true,
        nextServiceKm: null,
        nextServiceDate: null,
        driver: { ...vehicle().driver!, licenceStatus: 'EXPIRING' },
      }),
    );
    expect(screen.queryByRole('button', { name: /Edit/ })).not.toBeInTheDocument();
    expect(screen.getByText('Not set')).toBeInTheDocument();
    expect(screen.getByText('No record')).toBeInTheDocument();
    const status = within(screen.getByRole('list', { name: 'Status' }));
    expect(status.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Active',
      'Crew missing',
      'Licence expiring',
      'Service due',
    ]);
  });
});
