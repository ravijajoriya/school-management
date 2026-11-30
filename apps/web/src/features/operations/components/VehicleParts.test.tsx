import type { VehicleItem, VehicleServiceItem } from '@school/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { CrewPerson, ServiceRow, VehicleCard } from './VehicleParts';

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

const service = (over: Partial<VehicleServiceItem> = {}): VehicleServiceItem =>
  ({
    id: 's1',
    serviceDate: '2026-10-11',
    odometerKm: 43410,
    kmSincePrevious: 5160,
    garageName: 'Shree Ram Motors',
    invoiceNumber: 'SRM/2318',
    nextServiceKm: 48410,
    nextServiceDate: '2027-04-09',
    labourCost: 2400,
    partsCost: 9250,
    totalCost: 11650,
    notes: 'Brakes were squeaking',
    parts: [{ id: 'p1', partName: 'Engine oil', quantity: 2, cost: 3700 }],
    staff: [{ id: 'e1', fullName: 'Bhanwar Singh', designation: 'Driver' }],
    ...over,
  }) as VehicleServiceItem;

describe('ServiceRow', () => {
  it('shows date, total and parts · labour, and opens to the details', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render_(
      <ul>
        <ServiceRow service={service()} onEdit={onEdit} onDelete={onDelete} />
      </ul>,
    );
    const toggle = screen.getByRole('button', { name: 'Service of 11 Oct 2026: ₹11,650' });
    expect(toggle).toHaveTextContent('Parts ₹9,250 · Labour ₹2,400');
    expect(screen.getByText('11 Oct')).toBeInTheDocument();
    expect(screen.queryByText('Engine oil')).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('+5,160 km since last')).toBeInTheDocument();
    expect(screen.getByText('Invoice SRM/2318')).toBeInTheDocument();
    expect(screen.getByText('At 48,410 km or by 9 Apr 2027')).toBeInTheDocument();
    expect(screen.getByText('Engine oil')).toBeInTheDocument();
    expect(screen.getByText('Brakes were squeaking')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Edit service of 11 Oct 2026' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete service of 11 Oct 2026' }));
    expect(onEdit).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });
});

describe('CrewPerson', () => {
  it('shows the driver with phone, licence number and licence status', () => {
    render_(<CrewPerson label="Driver" person={vehicle().driver} driver />);
    expect(screen.getByText('Bhanwar Singh')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /9829011370/ })).toHaveAttribute(
      'href',
      'tel:9829011370',
    );
    expect(screen.getByText('RJ14 1')).toBeInTheDocument();
    expect(screen.getByText('Licence valid')).toBeInTheDocument();
  });

  it('says when nobody is set', () => {
    render_(<CrewPerson label="Conductor" person={null} />);
    expect(screen.getByText('Not set')).toBeInTheDocument();
  });
});

function render_(element: React.ReactElement) {
  return renderRoutes([{ path: '/', element }], { initialPath: '/' });
}
