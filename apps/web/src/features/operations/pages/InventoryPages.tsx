import {
  ITEM_CONDITIONS,
  ITEM_CONDITION_LABELS,
  PERMISSIONS,
  type InventoryItemRow,
  type ItemCondition,
} from '@school/shared';
import { Activity, Boxes, Plus, Search, Tag } from 'lucide-react';
import { useState } from 'react';
import { ViewToggle } from '@/components/common/ListParts';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageSpinner,
  Pagination,
  Select,
} from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { useViewMode } from '@/lib/use-view-mode';
import { InventoryItemCard, InventorySummaryCard } from '../components/InventoryParts';
import { OpsPageHeader } from '../components/OpsParts';
import { useFormErrors } from '../ops-utils';
import {
  useDeleteInventoryCategory,
  useDeleteInventoryItem,
  useInventoryCategories,
  useInventoryItems,
  useInventorySummary,
  useSaveInventoryCategory,
  useSaveInventoryItem,
} from '../operations-api';
import { ExportButtons } from '@/features/reports/components/ExportButtons';
import { usePagination } from '@/lib/use-pagination';
import { useConfirm } from '@/lib/dialogs';

export function InventoryPage() {
  const confirm = useConfirm();
  const { can } = useAuth();
  const manage = can(PERMISSIONS.INVENTORY_MANAGE);
  const categories = useInventoryCategories();
  const summary = useInventorySummary();
  const [categoryId, setCategoryId] = useState('');
  const [conditionStatus, setCondition] = useState<ItemCondition | ''>('');
  const [search, setSearch] = useState('');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const debounced = useDebouncedValue(search);
  const items = useInventoryItems({
    categoryId: categoryId || undefined,
    conditionStatus: conditionStatus || undefined,
    search: debounced,
    page,
    pageSize,
  });
  const remove = useDeleteInventoryItem();
  const [editing, setEditing] = useState<InventoryItemRow | 'new' | null>(null);
  const [managingCategories, setManagingCategories] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useViewMode('inventory');
  const onDelete = async (i: InventoryItemRow) => {
    if (
      !(await confirm({
        title: `Delete ${i.name} (${i.assetCode})?`,
        message: `Use this only for entries made by mistake; mark real disposals as "Disposed".`,
        confirmLabel: 'Delete',
        tone: 'danger',
      }))
    )
      return;
    setError(null);
    try {
      await remove.mutateAsync(i.id);
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={Boxes}
        title="Inventory"
        description="The school's asset register: furniture, IT, lab and sports equipment, and where it is."
        actions={
          <>
            <ExportButtons
              report="inventory"
              params={{ categoryId: categoryId || undefined }}
              size="md"
              className="contents [&_button]:min-w-[5.5rem]"
            />
            {manage && (
              <>
                <Button variant="secondary" onClick={() => setManagingCategories(true)}>
                  <Tag className="h-4 w-4" aria-hidden="true" /> Categories
                </Button>
                <Button
                  onClick={() => setEditing('new')}
                  disabled={!categories.data?.length}
                  className="ml-auto sm:ml-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> New item
                </Button>
              </>
            )}
          </>
        }
      />
      {summary.data && (
        <div className="mb-3 sm:mb-4">
          <InventorySummaryCard summary={summary.data} />
        </div>
      )}
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      <Card className="mb-3 p-3 sm:mb-4 sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Input
            id="iv-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Name, asset code or location"
            aria-label="Search"
            className="!pl-10"
          />
        </div>
        <div className="mt-3 flex items-end gap-2 sm:gap-3">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:gap-4">
            <div className="flex min-w-0 items-end gap-1.5 sm:gap-3">
              <span className="mb-0.5 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-ink min-[400px]:flex">
                <Tag className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor="iv-cat" className="mb-1 block text-[13px] text-ink sm:text-sm">
                  Category
                </label>
                <Select
                  id="iv-cat"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setPage(1);
                  }}
                  className="!py-1.5 sm:!py-2"
                >
                  <option value="">All</option>
                  {categories.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="flex min-w-0 items-end gap-1.5 sm:gap-3">
              <span className="mb-0.5 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-ink min-[400px]:flex">
                <Activity className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor="iv-cond" className="mb-1 block text-[13px] text-ink sm:text-sm">
                  Condition
                </label>
                <Select
                  id="iv-cond"
                  value={conditionStatus}
                  onChange={(e) => {
                    setCondition(e.target.value as ItemCondition | '');
                    setPage(1);
                  }}
                  className="!py-1.5 sm:!py-2"
                >
                  <option value="">All</option>
                  {ITEM_CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {ITEM_CONDITION_LABELS[c]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
          <div className="mb-0.5">
            <ViewToggle view={view} onChange={setView} />
          </div>
        </div>
      </Card>
      {items.isLoading ? (
        <PageSpinner />
      ) : !items.data?.items.length ? (
        <Card>
          <EmptyState
            icon={Boxes}
            title="No items"
            description={
              categories.data?.length
                ? undefined
                : 'Add a category first (e.g. Furniture, IT equipment).'
            }
          />
        </Card>
      ) : (
        <>
          <ul
            aria-label="Items"
            className={
              view === 'grid' ? 'grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3' : 'space-y-2.5'
            }
          >
            {items.data.items.map((i) => (
              <InventoryItemCard
                key={i.id}
                item={i}
                grid={view === 'grid'}
                onEdit={manage ? () => setEditing(i) : undefined}
                onDelete={manage ? () => onDelete(i) : undefined}
              />
            ))}
          </ul>
          <Card className="mt-3 sm:mt-4">
            <Pagination
              className="py-3.5"
              page={items.data.page}
              totalPages={items.data.totalPages}
              total={items.data.total}
              onChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
          </Card>
        </>
      )}
      {editing && (
        <ItemModal item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
      {managingCategories && <CategoriesModal onClose={() => setManagingCategories(false)} />}
    </div>
  );
}

function ItemModal({ item, onClose }: { item: InventoryItemRow | null; onClose: () => void }) {
  const categories = useInventoryCategories();
  const save = useSaveInventoryItem();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    categoryId: item?.category.id ?? categories.data?.[0]?.id ?? '',
    assetCode: item?.assetCode ?? '',
    name: item?.name ?? '',
    quantity: item?.quantity.toString() ?? '1',
    unit: item?.unit ?? '',
    location: item?.location ?? '',
    conditionStatus: item?.conditionStatus ?? 'GOOD',
    purchaseDate: item?.purchaseDate ?? '',
    purchaseCost: item?.purchaseCost?.toString() ?? '',
    notes: item?.notes ?? '',
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });
  const submit = async () => {
    errs.reset();
    try {
      await save.mutateAsync({
        id: item?.id,
        ...form,
        conditionStatus: form.conditionStatus as ItemCondition,
      });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={item ? `Edit ${item.name}` : 'New inventory item'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="it-name" error={errs.fields.name} required>
            <Input id="it-name" value={form.name} onChange={set('name')} />
          </Field>
          <Field label="Category" htmlFor="it-cat" error={errs.fields.categoryId} required>
            <Select id="it-cat" value={form.categoryId} onChange={set('categoryId')}>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Asset code"
            htmlFor="it-code"
            error={errs.fields.assetCode}
            hint={item ? undefined : 'Leave empty to number automatically (AST-00001)'}
          >
            <Input id="it-code" value={form.assetCode} onChange={set('assetCode')} />
          </Field>
          <Field label="Location" htmlFor="it-loc">
            <Input
              id="it-loc"
              value={form.location}
              onChange={set('location')}
              placeholder="Computer lab"
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Quantity" htmlFor="it-qty" error={errs.fields.quantity} required>
              <Input
                id="it-qty"
                type="number"
                min={0}
                step="any"
                value={form.quantity}
                onChange={set('quantity')}
              />
            </Field>
            <Field label="Unit" htmlFor="it-unit">
              <Input id="it-unit" value={form.unit} onChange={set('unit')} placeholder="pcs" />
            </Field>
          </div>
          <Field label="Condition" htmlFor="it-cond">
            <Select id="it-cond" value={form.conditionStatus} onChange={set('conditionStatus')}>
              {ITEM_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {ITEM_CONDITION_LABELS[c]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Purchase date" htmlFor="it-date">
            <Input
              id="it-date"
              type="date"
              value={form.purchaseDate}
              onChange={set('purchaseDate')}
            />
          </Field>
          <Field label="Purchase cost (₹)" htmlFor="it-cost" error={errs.fields.purchaseCost}>
            <Input
              id="it-cost"
              inputMode="decimal"
              value={form.purchaseCost}
              onChange={set('purchaseCost')}
            />
          </Field>
        </div>
        <Field label="Notes" htmlFor="it-notes">
          <Input id="it-notes" value={form.notes} onChange={set('notes')} />
        </Field>
      </div>
    </Modal>
  );
}

function CategoriesModal({ onClose }: { onClose: () => void }) {
  const categories = useInventoryCategories();
  const save = useSaveInventoryCategory();
  const remove = useDeleteInventoryCategory();
  const errs = useFormErrors();
  const [name, setName] = useState('');
  const add = async () => {
    errs.reset();
    try {
      await save.mutateAsync({ name });
      setName('');
    } catch (e) {
      errs.capture(e);
    }
  };
  const del = async (id: string) => {
    errs.reset();
    try {
      await remove.mutateAsync(id);
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title="Inventory categories"
      footer={<Button onClick={onClose}>Done</Button>}
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <ul className="divide-y divide-gray-100 text-sm">
          {categories.data?.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2">
              <span>
                {c.name} <span className="text-xs text-ink-muted">({c.items})</span>
              </span>
              {c.items === 0 && (
                <Button size="sm" variant="ghost" onClick={() => del(c.id)}>
                  Delete
                </Button>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-end gap-2">
          <Field label="New category" htmlFor="ic-name" error={errs.fields.name}>
            <Input
              id="ic-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Furniture"
            />
          </Field>
          <Button onClick={add} loading={save.isPending} disabled={!name.trim()}>
            Add
          </Button>
        </div>
      </div>
    </Modal>
  );
}
