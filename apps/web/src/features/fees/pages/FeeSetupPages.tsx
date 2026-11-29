import {
  BILLING_FREQUENCIES,
  BILLING_FREQUENCY_LABELS,
  PERMISSIONS,
  formatRupees,
  type BillingFrequency,
  type FeeHeadItem,
  type FeeStructureRow,
} from '@school/shared';
import {
  Bus,
  CalendarDays,
  ChevronDown,
  CirclePlay,
  CirclePlus,
  FileText,
  GraduationCap,
  Laptop,
  Layers,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  PageSpinner,
  Pagination,
  Select,
} from '@/components/ui';
import { YearPicker } from '@/features/admin/components/YearPicker';
import { useSectionOptions, useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { formatDate } from '@/lib/format';
import {
  useFeeHeads,
  useFeeStructures,
  useGenerateDues,
  useSaveFeeHead,
  useSaveFeeStructure,
} from '../fees-api';
import { useConfirm } from '@/lib/dialogs';
import { toneFor } from '@/lib/list-tone';
import { useRowPages } from '@/lib/use-row-pages';
import { SearchBox } from '@/components/common/ListParts';

// --- Fee heads ---------------------------------------------------------------------------------

function headLook(h: FeeHeadItem): [typeof Layers, string] {
  const name = `${h.code} ${h.name}`;
  if (/exam/i.test(name)) return [FileText, 'bg-amber-50 text-amber-600'];
  if (/annual/i.test(name)) return [CalendarDays, 'bg-violet-50 text-violet-600'];
  if (/tuition/i.test(name)) return [GraduationCap, 'bg-blue-50 text-blue-600'];
  if (/computer|lab|it\b/i.test(name)) return [Laptop, 'bg-sky-50 text-sky-600'];
  if (/transport|bus|van/i.test(name)) return [Bus, 'bg-orange-50 text-orange-600'];
  if (/sport|games/i.test(name)) return [Trophy, 'bg-green-50 text-green-600'];
  if (/misc/i.test(name)) return [Layers, 'bg-rose-50 text-rose-600'];
  return [Receipt, 'bg-gray-100 text-gray-600'];
}

export function FeeHeadsPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.FEES_CONFIGURE);
  const heads = useFeeHeads();
  const [editing, setEditing] = useState<FeeHeadItem | 'new' | null>(null);
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const list = (heads.data ?? []).filter(
    (h) => !q || h.name.toLowerCase().includes(q) || h.code.toLowerCase().includes(q),
  );
  const pages = useRowPages(list.length);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 sm:mb-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 sm:h-12 sm:w-12">
            <Layers className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
              Fee Heads
            </h1>
            <span
              className="mt-1 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
              aria-hidden="true"
            />
          </div>
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-ink-muted sm:text-base">
          The kinds of fees the school charges, e.g. tuition, annual charges, examination,
          transport.
        </p>
      </div>

      <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-3">
        <SearchBox
          className="min-w-0 flex-1"
          placeholder="Search fee heads"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            pages.setPage(1);
          }}
          aria-label="Search fee heads"
        />
        {manage && (
          <Button
            onClick={() => setEditing('new')}
            className="shrink-0 gap-1 !px-2.5 !text-[13px] sm:gap-1.5 sm:!px-4 sm:!text-sm"
          >
            <CirclePlus className="h-4 w-4" aria-hidden="true" /> New fee head
          </Button>
        )}
      </div>

      {heads.isLoading ? (
        <PageSpinner />
      ) : !heads.data?.length ? (
        <Card>
          <EmptyState
            title="No fee heads yet"
            description="Add tuition, annual charges, examination fee and so on."
          />
        </Card>
      ) : !list.length ? (
        <Card>
          <EmptyState title="No fee head matches your search" />
        </Card>
      ) : (
        <ul className="space-y-2.5 sm:space-y-3" aria-label="Fee heads">
          {list.map((h, i) => {
            const [Icon, tone] = headLook(h);
            return (
              <li
                key={h.id}
                aria-label={h.name}
                className={`flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50 sm:gap-4 sm:p-4 ${
                  pages.onPage(i) ? '' : 'hidden'
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tone}`}
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium uppercase tracking-wide text-ink-muted sm:text-xs">
                    {h.code}
                  </p>
                  <p className="truncate text-[15px] font-bold text-brand-navy sm:text-base">
                    {h.name}
                  </p>
                  {h.description && (
                    <p className="truncate text-[12px] text-ink-muted sm:text-[13px]">
                      {h.description}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold sm:text-xs ${
                    h.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {h.isActive ? 'Active' : 'Inactive'}
                </span>
                {manage && (
                  <button
                    type="button"
                    onClick={() => setEditing(h)}
                    aria-label={`Edit ${h.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-ink ring-1 ring-gray-200 transition-colors hover:bg-gray-100"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {list.length > 0 && (
        <Card className="mt-3 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={pages.page}
            totalPages={pages.totalPages}
            total={pages.total}
            onChange={pages.setPage}
            pageSize={pages.pageSize}
            onPageSizeChange={pages.setPageSize}
          />
        </Card>
      )}
      {editing && (
        <FeeHeadModal head={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function FeeHeadModal({ head, onClose }: { head: FeeHeadItem | null; onClose: () => void }) {
  const save = useSaveFeeHead();
  const [form, setForm] = useState({
    code: head?.code ?? '',
    name: head?.name ?? '',
    description: head?.description ?? '',
    isActive: head?.isActive ?? true,
  });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setErrs({});
    setError(null);
    try {
      await save.mutateAsync({ id: head?.id, ...form, ...(head ? {} : { isActive: undefined }) });
      onClose();
    } catch (e) {
      const r = splitFieldErrors(e);
      setErrs(r.fields);
      setError(r.general[0] ?? null);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={head ? `Edit ${head.name}` : 'New fee head'}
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
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
          <Field label="Code" htmlFor="fh-code" error={errs.code} required>
            <Input
              id="fh-code"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="TUITION"
            />
          </Field>
          <Field label="Name" htmlFor="fh-name" error={errs.name} required>
            <Input
              id="fh-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Tuition fee"
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="fh-desc">
          <Input
            id="fh-desc"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </Field>
        {head && (
          <Checkbox
            label="Active (inactive heads cannot be used in new plans or charges)"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
        )}
      </div>
    </Modal>
  );
}

// --- Fee plans ---------------------------------------------------------------------------------

export function FeePlansPage() {
  const confirm = useConfirm();
  const { can } = useAuth();
  const manage = can(PERMISSIONS.FEES_CONFIGURE);
  const { years, yearId, setYearId, year } = useYearSelection();
  const plans = useFeeStructures(yearId);
  const generate = useGenerateDues();
  const [editing, setEditing] = useState<FeeStructureRow | 'new' | null>(null);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const closed = year?.status === 'CLOSED';

  const onGenerate = async (p: FeeStructureRow) => {
    if (
      !(await confirm({
        title: `Bill every current student of ${p.class.name} with "${p.name}" (${formatRupees(p.total)} each)?`,
        message: `Students already billed are skipped.`,
        confirmLabel: 'Generate dues',
      }))
    )
      return;
    setMessage(null);
    try {
      const r = await generate.mutateAsync({ structureId: p.id });
      setMessage({
        tone: 'success',
        text: r.duesCreated
          ? `${r.duesCreated} dues created for ${p.class.name}${r.skipped ? ` (${r.skipped} already existed)` : ''}.`
          : `Everyone in ${p.class.name} was already billed — nothing new to add.`,
      });
    } catch (e) {
      setMessage({ tone: 'error', text: errorMessages(e)[0] });
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-3 sm:mb-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy ring-1 ring-blue-100 sm:h-12 sm:w-12">
            <Layers className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
              Fee Plans
            </h1>
            <span
              className="mt-1 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
              aria-hidden="true"
            />
          </div>
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-ink-muted sm:text-base">
          What each class pays in a year, with instalment due dates. Generating dues bills every
          current student of the class.
        </p>
      </div>

      <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <CalendarDays
            className="pointer-events-none absolute left-2 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink sm:left-3"
            aria-hidden="true"
          />
          <YearPicker
            yearId={yearId}
            onChange={setYearId}
            years={years.data}
            className="w-full !pl-7 !pr-5 sm:!pl-9 sm:!pr-7"
          />
        </div>
        {manage && !closed && (
          <Button
            onClick={() => setEditing('new')}
            className="shrink-0 gap-1 !px-2.5 !text-[13px] sm:ml-auto sm:gap-1.5 sm:!px-4 sm:!text-sm"
          >
            <CirclePlus className="h-4 w-4" aria-hidden="true" /> New fee plan
          </Button>
        )}
      </div>

      {message && (
        <div className="mb-3 sm:mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}
      {plans.isLoading ? (
        <PageSpinner />
      ) : !plans.data?.length ? (
        <Card>
          <EmptyState
            title="No fee plans for this year"
            description="Create one plan per class (you can copy amounts between classes)."
          />
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {plans.data.map((p, i) => (
            <PlanCard
              key={p.id}
              plan={p}
              defaultOpen={i === 0}
              onEdit={manage && !closed ? () => setEditing(p) : undefined}
              onGenerate={manage && !closed ? () => onGenerate(p) : undefined}
              generating={
                !!generate.isPending &&
                !!generate.variables &&
                'structureId' in generate.variables &&
                generate.variables.structureId === p.id
              }
            />
          ))}
        </div>
      )}
      {editing && (
        <FeePlanModal
          yearId={yearId}
          plan={editing === 'new' ? null : editing}
          plans={plans.data ?? []}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function feeHeadLook(name: string): [typeof Layers, string] {
  if (/exam/i.test(name)) return [FileText, 'bg-amber-50 text-amber-600'];
  if (/annual/i.test(name)) return [CalendarDays, 'bg-violet-50 text-violet-600'];
  if (/tuition/i.test(name)) return [Layers, 'bg-blue-50 text-blue-600'];
  if (/transport|bus|van/i.test(name)) return [Bus, 'bg-orange-50 text-orange-600'];
  return [Receipt, 'bg-gray-100 text-gray-600'];
}

/** One fee plan: class · name, frequency · total · billed; opens to its items and actions. */
function PlanCard({
  plan: p,
  defaultOpen,
  onEdit,
  onGenerate,
  generating,
}: {
  plan: FeeStructureRow;
  defaultOpen: boolean;
  onEdit?: () => void;
  onGenerate?: () => void;
  generating: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = `plan-${p.id}`;
  return (
    <Card className="overflow-hidden">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex w-full items-center gap-3 p-3 text-left sm:p-4"
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${toneFor(p.class.name)}`}
          >
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold leading-snug text-brand-navy sm:text-base">
              {p.class.name} · {p.name} {!p.isActive && <Badge tone="gray">inactive</Badge>}
            </span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-muted sm:text-[13px]">
              {BILLING_FREQUENCY_LABELS[p.billingFrequency]} · {formatRupees(p.total)} per student ·{' '}
              {p.studentsBilled ? `${p.studentsBilled} student(s) billed` : 'not billed yet'}
            </span>
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-ink">
            <ChevronDown
              className={`h-5 w-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>
      </h2>
      <div id={bodyId} hidden={!open} className="border-t border-gray-100">
        <table data-fit className="w-full text-[12.5px] sm:text-sm">
          <thead className="bg-surface text-left text-[10.5px] uppercase text-ink-muted sm:text-xs sm:tracking-wide">
            <tr>
              <th className="py-2 pl-3 pr-2 font-semibold sm:pl-4">Fee head</th>
              <th className="px-2 py-2 font-semibold">Due date</th>
              <th className="py-2 pl-2 pr-3 text-right font-semibold sm:pr-4">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {p.items.map((it) => {
              const [Icon, tone] = feeHeadLook(`${it.feeHead.code} ${it.feeHead.name}`);
              return (
                <tr key={it.id}>
                  <td className="py-2 pl-3 pr-2 sm:pl-4">
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${tone}`}
                      >
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      </span>
                      <span className="leading-snug text-ink">
                        {it.feeHead.name}
                        {it.installmentLabel && (
                          <>
                            {' '}
                            <span className="whitespace-nowrap">— {it.installmentLabel}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-ink-muted">
                    {it.dueDate ? formatDate(it.dueDate) : 'No due date'}
                  </td>
                  <td className="whitespace-nowrap py-2 pl-2 pr-3 text-right font-bold text-brand-navy sm:pr-4">
                    {formatRupees(it.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(onEdit || onGenerate) && (
          <div className="flex items-center gap-3 border-t border-gray-100 p-3 sm:p-4">
            {onEdit && (
              <Button variant="ghost" onClick={onEdit} className="flex-1 sm:flex-none">
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
              </Button>
            )}
            {onEdit && onGenerate && (
              <span className="h-8 w-px bg-gray-200 sm:hidden" aria-hidden="true" />
            )}
            {onGenerate && (
              <Button
                onClick={onGenerate}
                disabled={!p.isActive}
                loading={generating}
                className="flex-[1.4] sm:ml-auto sm:flex-none"
              >
                <CirclePlay className="h-4 w-4" aria-hidden="true" /> Generate dues
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

interface ItemDraft {
  feeHeadId: string;
  amount: string;
  dueDate: string;
  installmentLabel: string;
}

function FeePlanModal({
  yearId,
  plan,
  plans,
  onClose,
}: {
  yearId: string;
  plan: FeeStructureRow | null;
  plans: FeeStructureRow[];
  onClose: () => void;
}) {
  const heads = useFeeHeads();
  const sections = useSectionOptions(yearId);
  const save = useSaveFeeStructure();
  const classes = [...new Map((sections.data ?? []).map((c) => [c.class.id, c.class])).values()];
  const locked = !!plan && plan.studentsBilled > 0;
  const toDraft = (p: FeeStructureRow): ItemDraft[] =>
    p.items.map((i) => ({
      feeHeadId: i.feeHead.id,
      amount: String(i.amount),
      dueDate: i.dueDate ?? '',
      installmentLabel: i.installmentLabel ?? '',
    }));
  const [form, setForm] = useState({
    classId: plan?.class.id ?? '',
    name: plan?.name ?? '',
    billingFrequency: (plan?.billingFrequency ?? 'QUARTERLY') as BillingFrequency,
    isActive: plan?.isActive ?? true,
  });
  const [items, setItems] = useState<ItemDraft[]>(
    plan ? toDraft(plan) : [{ feeHeadId: '', amount: '', dueDate: '', installmentLabel: '' }],
  );
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const activeHeads = (heads.data ?? []).filter((h) => h.isActive);
  const total = items.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const setItem = (idx: number, patch: Partial<ItemDraft>) =>
    setItems((list) => list.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const submit = async () => {
    setErrs({});
    setError(null);
    const payloadItems = items.map((i) => ({
      feeHeadId: i.feeHeadId,
      amount: i.amount,
      dueDate: i.dueDate,
      installmentLabel: i.installmentLabel,
    }));
    try {
      if (plan) {
        await save.mutateAsync({
          id: plan.id,
          name: form.name,
          billingFrequency: form.billingFrequency,
          isActive: form.isActive,
          ...(locked ? {} : { items: payloadItems as never }),
        });
      } else {
        await save.mutateAsync({
          academicYearId: yearId,
          classId: form.classId,
          name: form.name,
          billingFrequency: form.billingFrequency,
          items: payloadItems as never,
        });
      }
      onClose();
    } catch (e) {
      const r = splitFieldErrors(e);
      setErrs(r.fields);
      setError(
        r.general[0] ?? Object.entries(r.fields).find(([k]) => k.startsWith('items'))?.[1] ?? null,
      );
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={plan ? `Edit ${plan.class.name} · ${plan.name}` : 'New fee plan'}
      footer={
        <>
          <span className="mr-auto text-sm text-ink-muted">
            Total per student: {formatRupees(total)}
          </span>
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
        {error && <Alert>{error}</Alert>}
        {locked && (
          <Alert tone="info">
            {plan!.studentsBilled} student(s) have already been billed from this plan, so its fees
            are fixed. You can still rename or deactivate it, or add one-off charges to individual
            students.
          </Alert>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Class" htmlFor="fp-class" error={errs.classId} required>
            <Select
              id="fp-class"
              value={form.classId}
              onChange={(e) => setForm((f) => ({ ...f, classId: e.target.value }))}
              disabled={!!plan}
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Plan name" htmlFor="fp-name" error={errs.name} required>
            <Input
              id="fp-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Annual fees"
            />
          </Field>
          <Field label="Billing" htmlFor="fp-freq">
            <Select
              id="fp-freq"
              value={form.billingFrequency}
              onChange={(e) =>
                setForm((f) => ({ ...f, billingFrequency: e.target.value as BillingFrequency }))
              }
            >
              {BILLING_FREQUENCIES.map((b) => (
                <option key={b} value={b}>
                  {BILLING_FREQUENCY_LABELS[b]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {!plan && plans.length > 0 && (
          <Field label="Copy fees from another plan (optional)" htmlFor="fp-copy">
            <Select
              id="fp-copy"
              value=""
              onChange={(e) => {
                const p = plans.find((x) => x.id === e.target.value);
                if (p) setItems(toDraft(p));
              }}
            >
              <option value="">—</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.class.name} · {p.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-brand-navy">Fees in this plan</h3>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="grid items-end gap-2 sm:grid-cols-[1.3fr_1fr_110px_150px_auto]"
              >
                <Field label={idx === 0 ? 'Fee head' : ''} htmlFor={`fp-h-${idx}`}>
                  <Select
                    id={`fp-h-${idx}`}
                    value={it.feeHeadId}
                    onChange={(e) => setItem(idx, { feeHeadId: e.target.value })}
                    disabled={locked}
                    aria-label={`Fee head ${idx + 1}`}
                  >
                    <option value="">Select</option>
                    {activeHeads.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={idx === 0 ? 'Instalment label' : ''} htmlFor={`fp-l-${idx}`}>
                  <Input
                    id={`fp-l-${idx}`}
                    value={it.installmentLabel}
                    onChange={(e) => setItem(idx, { installmentLabel: e.target.value })}
                    placeholder="Q1 (Apr–Jun)"
                    disabled={locked}
                    aria-label={`Instalment label ${idx + 1}`}
                  />
                </Field>
                <Field label={idx === 0 ? 'Amount (₹)' : ''} htmlFor={`fp-a-${idx}`}>
                  <Input
                    id={`fp-a-${idx}`}
                    type="number"
                    min={0}
                    step="0.01"
                    value={it.amount}
                    onChange={(e) => setItem(idx, { amount: e.target.value })}
                    disabled={locked}
                    aria-label={`Amount ${idx + 1}`}
                  />
                </Field>
                <Field label={idx === 0 ? 'Due date' : ''} htmlFor={`fp-d-${idx}`}>
                  <Input
                    id={`fp-d-${idx}`}
                    type="date"
                    value={it.dueDate}
                    onChange={(e) => setItem(idx, { dueDate: e.target.value })}
                    disabled={locked}
                    aria-label={`Due date ${idx + 1}`}
                  />
                </Field>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setItems((l) => l.filter((_, i) => i !== idx))}
                  disabled={locked || items.length === 1}
                  aria-label={`Remove fee ${idx + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          {!locked && (
            <Button
              size="sm"
              variant="secondary"
              className="mt-2"
              onClick={() =>
                setItems((l) => [
                  ...l,
                  { feeHeadId: '', amount: '', dueDate: '', installmentLabel: '' },
                ])
              }
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Add fee
            </Button>
          )}
          {!activeHeads.length && (
            <p className="mt-2 text-xs text-ink-muted">
              Create fee heads first (Fees → Fee heads).
            </p>
          )}
        </div>
        {plan && (
          <Checkbox
            label="Active (inactive plans cannot generate dues)"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
        )}
      </div>
    </Modal>
  );
}
