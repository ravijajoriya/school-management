import type { InventoryItemRow } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InventoryItemCard, InventorySummaryCard } from './InventoryParts';

const item = (over: Partial<InventoryItemRow> = {}): InventoryItemRow => ({
  id: 'i1',
  category: { id: 'c1', name: 'Furniture' },
  assetCode: 'AST-004',
  name: 'Student desk (dual)',
  quantity: 240,
  unit: 'pcs',
  location: 'Classrooms',
  conditionStatus: 'GOOD',
  purchaseDate: null,
  purchaseCost: 768000,
  notes: null,
  ...over,
});

describe('InventoryItemCard', () => {
  it('shows code, name, location, category · qty, condition and cost, with Edit / Delete', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <ul>
        <InventoryItemCard item={item()} onEdit={onEdit} onDelete={onDelete} />
      </ul>,
    );
    const card = screen.getByRole('listitem');
    expect(card).toHaveTextContent('AST-004');
    expect(card).toHaveTextContent('Student desk (dual)');
    expect(card).toHaveTextContent('Classrooms');
    expect(card).toHaveTextContent('Furniture · Qty 240 pcs');
    expect(screen.getByText('Good')).toHaveClass('bg-green-100');
    expect(card).toHaveTextContent('₹7,68,000');
    await userEvent.click(screen.getByRole('button', { name: 'Edit Student desk (dual)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete Student desk (dual)' }));
    expect(onEdit).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });

  it('shows a damaged item without cost or buttons in the grid layout', () => {
    render(
      <ul>
        <InventoryItemCard
          item={item({ conditionStatus: 'DAMAGED', purchaseCost: null, location: null })}
          grid
        />
      </ul>,
    );
    expect(screen.getByText('Damaged')).toHaveClass('bg-red-100');
    expect(screen.getByText('No location')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('InventorySummaryCard', () => {
  it('shows categories, items and value, and opens the per-category breakdown', async () => {
    render(
      <InventorySummaryCard
        summary={{
          categories: [
            {
              id: 'a',
              name: 'Furniture',
              items: 2,
              quantity: 270,
              value: 822000,
              needsAttention: 1,
            },
            { id: 'b', name: 'IT', items: 3, quantity: 25, value: 755000, needsAttention: 0 },
          ],
          byCondition: {},
          totalValue: 1577000,
        }}
      />,
    );
    const summary = screen.getByRole('region', { name: 'Inventory summary' });
    expect(summary).toHaveTextContent('Categories2');
    expect(summary).toHaveTextContent('Total items5');
    expect(summary).toHaveTextContent('Total value₹15,77,000');
    await userEvent.click(screen.getByRole('button', { name: /View by category/ }));
    expect(screen.getByText('2 items · qty 270 · 1 need attention')).toBeInTheDocument();
  });
});
