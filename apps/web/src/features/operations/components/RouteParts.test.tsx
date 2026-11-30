import type { RouteItem } from '@school/shared';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/render';
import { RouteCard } from './RouteParts';

const route = (over: Partial<RouteItem> = {}): RouteItem => ({
  id: 'r1',
  name: 'Route 1 – Vaishali Nagar',
  description: null,
  isActive: true,
  vehicle: {
    id: 'v1',
    registrationNumber: 'RJ14 PB 4521',
    capacity: 40,
    driver: { id: 'd1', fullName: 'Bhanwar Singh', phone: null },
    conductor: { id: 'c1', fullName: 'Gopal Saini', phone: null },
  } as RouteItem['vehicle'],
  stops: [
    {
      id: 's1',
      sequenceNo: 1,
      name: 'Gandhi Path',
      pickupTime: '07:05',
      dropTime: '14:20',
      students: 2,
    },
    {
      id: 's2',
      sequenceNo: 2,
      name: 'Queens Road',
      pickupTime: null,
      dropTime: '14:00',
      students: 1,
    },
  ] as RouteItem['stops'],
  students: 6,
  ...over,
});

const render = (r: RouteItem, onEdit?: () => void) =>
  renderRoutes([{ path: '/', element: <RouteCard route={r} onEdit={onEdit} /> }], {
    initialPath: '/',
  });

describe('RouteCard', () => {
  it('shows vehicle, crew, stops with times and riders, seats and the route sheet link', async () => {
    const onEdit = vi.fn();
    render(route(), onEdit);
    expect(screen.getByRole('heading', { name: 'Route 1 – Vaishali Nagar' })).toBeInTheDocument();
    expect(screen.getByText('RJ14 PB 4521')).toBeInTheDocument();
    expect(screen.getByText('Driver Bhanwar Singh · Conductor Gopal Saini')).toBeInTheDocument();
    const stops = within(screen.getByRole('list', { name: /Stops on/ })).getAllByRole('listitem');
    expect(stops[0]).toHaveTextContent('1. Gandhi Path07:05 / 14:20 · 2 students');
    expect(stops[1]).toHaveTextContent('— / 14:00 · 1 student');
    expect(screen.getByText('6 / 40')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Route sheet' })).toHaveAttribute(
      'href',
      '/admin/transport/routes/r1',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit Route 1 – Vaishali Nagar' }));
    expect(onEdit).toHaveBeenCalled();
  });

  it('hides Edit without permission and handles no vehicle, no stops and inactive routes', () => {
    render(route({ vehicle: null, stops: [], isActive: false, students: 1 }));
    expect(screen.queryByRole('button', { name: /Edit/ })).not.toBeInTheDocument();
    expect(screen.getByText('No vehicle')).toBeInTheDocument();
    expect(screen.getByText('No stops yet.')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(screen.getByText('Student')).toBeInTheDocument();
  });
});
