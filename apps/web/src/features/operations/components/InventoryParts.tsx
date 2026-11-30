import {
  ITEM_CONDITION_LABELS,
  formatRupees,
  type InventoryItemRow,
  type ItemCondition,
} from '@school/shared';
import {
  Armchair,
  Box,
  ChevronDown,
  Dumbbell,
  FlaskConical,
  Layers,
  MapPin,
  Monitor,
  Package,
  Pencil,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import type { InventorySummary } from '../operations-api';

const CONDITION_PILL: Record<ItemCondition, string> = {
  GOOD: 'bg-green-100 text-green-800',
  NEEDS_REPAIR: 'bg-amber-100 text-amber-800',
  DAMAGED: 'bg-red-100 text-red-700',
  DISPOSED: 'bg-gray-100 text-ink-muted',
};

/** An icon and tile colour that suit the item's category (furniture, IT, lab, sports…). */
function categoryLook(name: string): [LucideIcon, string] {
  const n = name.toLowerCase();
  if (/furn|desk|chair|bench/.test(n)) return [Armchair, 'bg-blue-50 text-blue-700'];
  if (/it|computer|electr|projector|tech/.test(n)) return [Monitor, 'bg-violet-50 text-violet-700'];
  if (/lab|science|chem|physic/.test(n)) return [FlaskConical, 'bg-green-50 text-green-700'];
  if (/sport|game|play/.test(n)) return [Dumbbell, 'bg-amber-50 text-amber-700'];
  return [Package, 'bg-sky-50 text-sky-700'];
}

function SummaryTile({
  icon: Icon,
  tone,
  label,
  value,
}: {
  icon: LucideIcon;
  tone: string;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tone}`}
      >
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[12px] text-ink-muted sm:text-[13.5px]">{label}</p>
        <p className="text-[17px] font-bold leading-tight text-brand-navy sm:text-[22px]">
          {value}
        </p>
      </div>
    </div>
  );
}

/** Categories, items and total value, with a per-category breakdown on demand. */
export function InventorySummaryCard({ summary }: { summary: InventorySummary }) {
  const [open, setOpen] = useState(false);
  const items = summary.categories.reduce((n, c) => n + c.items, 0);
  return (
    <section
      aria-label="Inventory summary"
      className="rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50 sm:p-4"
    >
      <div className="grid grid-cols-[0.8fr_0.8fr_1.2fr] gap-2 [&>*+*]:border-l [&>*+*]:border-gray-200 [&>*+*]:pl-2.5 sm:gap-4 sm:[&>*+*]:pl-4">
        <SummaryTile
          icon={Box}
          tone="bg-blue-50 text-blue-700"
          label="Categories"
          value={summary.categories.length}
        />
        <SummaryTile
          icon={Box}
          tone="bg-green-50 text-green-700"
          label="Total items"
          value={items}
        />
        <SummaryTile
          icon={Layers}
          tone="bg-amber-50 text-amber-600"
          label="Total value"
          value={formatRupees(summary.totalValue)}
        />
      </div>
      {summary.categories.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="inv-by-category"
            className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium text-blue-700 hover:underline"
          >
            {open ? 'Hide' : 'View'} by category
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {open && (
            <ul id="inv-by-category" className="mt-2 divide-y divide-gray-100 text-[13px]">
              {summary.categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="min-w-0">
                    <span className="font-medium text-ink">{c.name}</span>
                    <span className="block text-[12px] text-ink-muted">
                      {c.items} item{c.items === 1 ? '' : 's'} · qty {c.quantity}
                      {c.needsAttention ? ` · ${c.needsAttention} need attention` : ''}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink">{formatRupees(c.value)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 pt-1.5 text-[12px] text-ink-muted">
                <span>Total excludes disposed items</span>
                <span className="font-semibold text-ink">{formatRupees(summary.totalValue)}</span>
              </li>
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/**
 * One asset: category icon, code, name, location, quantity, condition and cost, with Edit /
 * Delete when allowed. `grid` stacks it for the two-column layout.
 */
export function InventoryItemCard({
  item: i,
  grid = false,
  onEdit,
  onDelete,
}: {
  item: InventoryItemRow;
  grid?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const [Icon, tone] = categoryLook(i.category.name);
  const pill = (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${CONDITION_PILL[i.conditionStatus]}`}
    >
      {ITEM_CONDITION_LABELS[i.conditionStatus]}
    </span>
  );
  const cost = (
    <span className="block whitespace-nowrap text-[15px] font-semibold text-ink">
      {i.purchaseCost === null ? '—' : formatRupees(i.purchaseCost)}
    </span>
  );
  const qty = `Qty ${i.quantity}${i.unit ? ` ${i.unit}` : ''}`;
  const buttons = (onEdit || onDelete) && (
    <span className="flex shrink-0 gap-1.5">
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${i.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${i.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-ink shadow-sm hover:border-red-300 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </span>
  );
  const tile = (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
  const location = (
    <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-muted">
      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{i.location ?? 'No location'}</span>
    </span>
  );

  if (grid)
    return (
      <li className="flex flex-col rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50">
        <div className="flex items-start justify-between gap-2">
          {tile}
          {pill}
        </div>
        <p className="mt-2 text-[13.5px] font-bold text-brand-navy">{i.assetCode}</p>
        <p className="text-[14px] leading-snug text-ink">{i.name}</p>
        {location}
        <p className="mt-0.5 text-[12px] text-ink-muted">
          {i.category.name} · {qty}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2 [&>span:last-child]:ml-auto">
          {cost}
          {buttons}
        </div>
      </li>
    );

  return (
    <li className="flex items-start gap-3 rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:items-center sm:p-4">
      {tile}
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-bold text-brand-navy">{i.assetCode}</p>
        <p className="text-[14.5px] leading-snug text-ink">{i.name}</p>
        {location}
        <p className="text-[12px] text-ink-muted">
          {i.category.name} · {qty}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex flex-col items-end gap-1 sm:min-w-[7.5rem] sm:items-start">
          {pill}
          {cost}
        </div>
        {buttons}
      </div>
    </li>
  );
}
