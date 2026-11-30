import {
  COMPONENT_TYPES,
  PAYROLL_STATUS_LABELS,
  PERMISSIONS,
  formatRupees,
  type ComponentType,
  type PayrollRecordItem,
  type PayrollRunItem,
  type PayrollRunListItem,
  type PayrollStatus,
  type SalaryComponentItem,
} from '@school/shared';
import {
  ArrowLeft,
  BadgeCheck,
  Calculator,
  Check,
  CalendarDays,
  Car,
  ChevronRight,
  CircleCheck,
  Coins,
  HandCoins,
  HeartPulse,
  History,
  House,
  Layers,
  Pencil,
  PencilLine,
  Percent,
  Play,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  TrendingDown,
  TrendingUp,
  Umbrella,
  Users,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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
  PageHeader,
  PageSpinner,
  Pagination,
  Select,
} from '@/components/ui';
import { useEmployeeOptions } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { formatDate, formatDateTime, todayIso } from '@/lib/format';
import { OpsPageHeader, Td, Th } from '../components/OpsParts';
import { StaffPayCard } from '../components/PayrollRunParts';
import { monthName, tbodyClass, theadClass, useFormErrors } from '../ops-utils';
import {
  useMyPayslips,
  usePayrollAction,
  usePayrollRun,
  usePayrollRuns,
  usePayslip,
  useSalaryComponents,
  useSaveSalaryComponent,
} from '../operations-api';
import { ExportButtons } from '@/features/reports/components/ExportButtons';
import { useConfirm, usePrompt } from '@/lib/dialogs';
import { useRowPages } from '@/lib/use-row-pages';

const STATUS_TONE: Record<PayrollStatus, 'amber' | 'navy' | 'green'> = {
  DRAFT: 'amber',
  APPROVED: 'navy',
  PAID: 'green',
};

// --- Runs ------------------------------------------------------------------------------------

export function PayrollRunsPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.PAYROLL_MANAGE);
  const runs = usePayrollRuns();
  const action = usePayrollAction();
  const navigate = useNavigate();
  const [month, setMonth] = useState(todayIso().slice(0, 7));
  const [error, setError] = useState<string | null>(null);
  const create = async () => {
    setError(null);
    try {
      const run = await action.mutateAsync({ kind: 'create', month });
      if (run) navigate(`/admin/payroll/${run.id}`);
    } catch (e) {
      setError(errorMessages(e)[0].replace(/^month: /, ''));
    }
  };
  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={Wallet}
        title="Payroll"
        description="Monthly salaries. Each month starts from the previous month's amounts; edit what changed, approve, then mark as paid."
        actions={
          <Link
            to="/admin/payroll/components"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-[15px] font-medium text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy sm:text-sm"
          >
            <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden="true" /> Salary components
          </Link>
        }
      />
      {manage && (
        <Card className="mb-3 p-3.5 sm:mb-4 sm:p-5">
          <label
            htmlFor="pr-month"
            className="mb-2 flex items-center gap-2.5 text-[15px] font-medium text-ink"
          >
            <CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" /> Payroll month
          </label>
          <div className="flex gap-2.5 sm:gap-3">
            <Input
              id="pr-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="relative min-w-0 flex-1 sm:max-w-xs [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
            />
            <Button
              onClick={create}
              loading={action.isPending}
              disabled={!month}
              className="shrink-0"
            >
              <Play className="h-4 w-4" aria-hidden="true" /> Prepare payroll
            </Button>
          </div>
          {error && (
            <div className="mt-3">
              <Alert>{error}</Alert>
            </div>
          )}
        </Card>
      )}
      <section
        aria-labelledby="pr-history"
        className="rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:p-5"
      >
        <h2
          id="pr-history"
          className="mb-3 flex items-center gap-2.5 text-[17px] font-bold text-brand-navy"
        >
          <History className="h-[22px] w-[22px] shrink-0 text-amber-500" aria-hidden="true" />
          Payroll history
        </h2>
        {runs.isLoading ? (
          <PageSpinner />
        ) : !runs.data?.length ? (
          <EmptyState icon={Wallet} title="No payroll yet" />
        ) : (
          <ul className="space-y-2.5" aria-label="Payroll months">
            {runs.data.map((r) => (
              <PayrollRunRow key={r.id} run={r} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const RUN_LOOK: Record<PayrollStatus, [typeof Wallet, string]> = {
  DRAFT: [PencilLine, 'bg-amber-100 text-amber-800'],
  APPROVED: [BadgeCheck, 'bg-blue-100 text-blue-800'],
  PAID: [CircleCheck, 'bg-green-100 text-green-800'],
};

/** One payroll month: staff count, net pay and status; opens the month. */
function PayrollRunRow({ run: r }: { run: PayrollRunListItem }) {
  const [Icon, pill] = RUN_LOOK[r.status];
  return (
    <li>
      <Link
        to={`/admin/payroll/${r.id}`}
        className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 transition-colors hover:border-brand-navy/30 hover:bg-surface sm:p-3.5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-bold text-brand-navy">{monthName(r.month)}</span>
          <span className="block text-[13px] text-ink-muted">
            <span className="whitespace-nowrap">{r.employees} staff</span> ·{' '}
            <span className="whitespace-nowrap">Net pay {formatRupees(r.net)}</span>
          </span>
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${pill}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {PAYROLL_STATUS_LABELS[r.status]}
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function PayrollRunPage() {
  const prompt = usePrompt();
  const confirm = useConfirm();
  const { id = '' } = useParams();
  const { can } = useAuth();
  const run = usePayrollRun(id);
  const action = usePayrollAction();
  const staff = useEmployeeOptions();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<PayrollRecordItem | null>(null);
  const [adding, setAdding] = useState('');
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'name' | 'net-desc' | 'net-asc'>('name');
  const [sortOpen, setSortOpen] = useState(false);
  const needle = q.trim().toLowerCase();
  const shown = (run.data?.records ?? [])
    .filter(
      (rec) =>
        !needle ||
        `${rec.employee.fullName} ${rec.employee.employeeCode}`.toLowerCase().includes(needle),
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.employee.fullName.localeCompare(b.employee.fullName)
        : sort === 'net-desc'
          ? b.net - a.net
          : a.net - b.net,
    );
  const pages = useRowPages(shown.length);
  if (run.isLoading) return <PageSpinner />;
  if (!run.data) return <Alert>{errorMessages(run.error)[0]}</Alert>;
  const r = run.data;
  const draft = r.status === 'DRAFT';
  const manage = can(PERMISSIONS.PAYROLL_MANAGE) && draft;
  const approve = can(PERMISSIONS.PAYROLL_APPROVE);
  const doAction = async (a: Parameters<typeof action.mutateAsync>[0], ok: string) => {
    setMessage(null);
    try {
      await action.mutateAsync(a);
      if (a.kind === 'delete') navigate('/admin/payroll');
      else setMessage({ tone: 'success', text: ok });
    } catch (e) {
      setMessage({ tone: 'error', text: errorMessages(e)[0] });
    }
  };
  const missing = staff.data?.filter((s) => !r.records.some((x) => x.employee.id === s.id)) ?? [];
  const removeRecord = async (rec: PayrollRecordItem) => {
    if (
      await confirm({
        title: `Remove ${rec.employee.fullName} from this payroll?`,
        confirmLabel: 'Remove',
        tone: 'danger',
      })
    )
      void doAction({ kind: 'remove', runId: r.id, recordId: rec.id }, 'Removed.');
  };
  const [StatusIcon, statusPill] = RUN_LOOK[r.status];
  return (
    <div className="max-w-5xl">
      <Link
        to="/admin/payroll"
        className="mb-3 inline-flex items-center gap-2 text-[15px] text-ink hover:text-brand-navy hover:underline sm:mb-4 print:hidden"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Payroll
      </Link>
      <div className="mb-3 flex items-start gap-3 sm:mb-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy ring-1 ring-blue-100 sm:h-14 sm:w-14 print:hidden">
          <Wallet className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
            Payroll – {monthName(r.month)}
          </h1>
          <span
            className="mt-1.5 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12 print:hidden"
            aria-hidden="true"
          />
          <p className="mt-2 text-[13px] leading-snug text-ink-muted sm:text-base">
            {formatDate(r.periodStart)} to {formatDate(r.periodEnd)} · prepared by {r.createdBy}
            {r.approvedBy ? ` · approved by ${r.approvedBy}` : ''}
            {r.paidAt ? ` · paid ${formatDateTime(r.paidAt)}` : ''}
          </p>
          <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${statusPill}`}
          >
            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {PAYROLL_STATUS_LABELS[r.status]}
          </span>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-2 sm:mb-4 sm:gap-3 print:hidden">
        <ExportButtons
          report="payroll-register"
          params={{ runId: r.id }}
          size="md"
          className="contents [&_button]:min-w-[5.5rem]"
        />
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" /> Print register
        </Button>
        {draft && can(PERMISSIONS.PAYROLL_MANAGE) && (
          <Button
            variant="secondary"
            onClick={async () => {
              if (
                await confirm({
                  title: 'Delete this draft payroll?',
                  confirmLabel: 'Delete',
                  tone: 'danger',
                })
              )
                void doAction({ kind: 'delete', runId: r.id }, '');
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete draft
          </Button>
        )}
        {approve && draft && (
          <Button
            onClick={async () => {
              if (
                await confirm({
                  title: `Approve payroll for ${monthName(r.month)}?`,
                  message: `It can no longer be edited unless reopened.`,
                  confirmLabel: 'Approve',
                })
              )
                void doAction(
                  { kind: 'approve', runId: r.id },
                  'Payroll approved. Staff can now see their payslips.',
                );
            }}
          >
            <Check className="h-4 w-4" aria-hidden="true" /> Approve
          </Button>
        )}
        {approve && r.status === 'APPROVED' && (
          <>
            <Button
              variant="secondary"
              onClick={async () => {
                const reason = await prompt({
                  title: 'Reopen payroll',
                  message:
                    'The month goes back to draft so entries can be corrected. Staff stop seeing these payslips until it is approved again.',
                  label: 'Reason for reopening',
                  confirmLabel: 'Reopen',
                });
                if (reason)
                  void doAction(
                    { kind: 'reopen', runId: r.id, reason },
                    'Payroll reopened for changes.',
                  );
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reopen
            </Button>
            <Button
              onClick={async () => {
                if (
                  await confirm({
                    title: 'Mark as paid?',
                    message: 'A paid payroll is final.',
                    confirmLabel: 'Mark as paid',
                  })
                )
                  void doAction({ kind: 'pay', runId: r.id }, 'Payroll marked as paid.');
              }}
            >
              <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Mark as paid
            </Button>
          </>
        )}
      </div>
      {message && (
        <div className="mb-3 print:hidden">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}
      <div className="mb-3 grid grid-cols-2 gap-2.5 sm:mb-4 sm:grid-cols-4 sm:gap-3">
        {(
          [
            ['Staff', r.totals.employees.toString(), Users, 'bg-blue-50 text-blue-700'],
            ['Gross', formatRupees(r.totals.gross), Coins, 'bg-green-50 text-green-700'],
            ['Deductions', formatRupees(r.totals.deductions), Calculator, 'bg-red-50 text-red-600'],
            ['Net pay', formatRupees(r.totals.net), HandCoins, 'bg-violet-50 text-violet-700'],
          ] as const
        ).map(([label, value, Icon, tone]) => (
          <div
            key={label}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/40 sm:gap-3 sm:p-4"
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 print:hidden ${tone}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] text-ink-muted">{label}</p>
              <p className="truncate text-[17px] font-bold text-brand-navy sm:text-xl">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <Card className="mb-3 p-3 sm:mb-4 sm:p-4 print:hidden">
        <div className="flex gap-2 sm:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                pages.setPage(1);
              }}
              placeholder="Name or employee code"
              aria-label="Search staff by name or employee code"
              className="!pl-10"
            />
          </div>
          <button
            type="button"
            onClick={() => setSortOpen((o) => !o)}
            aria-expanded={sortOpen}
            aria-controls="pr-sort"
            aria-label="Sort"
            className={`flex h-[42px] w-11 shrink-0 items-center justify-center rounded-lg border bg-white text-ink transition-colors hover:border-brand-navy/40 ${sortOpen ? 'border-brand-navy' : 'border-gray-300'}`}
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {sortOpen && (
          <div id="pr-sort" className="mt-3 sm:max-w-xs">
            <Field label="Sort by" htmlFor="pr-sort-by">
              <Select
                id="pr-sort-by"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as typeof sort);
                  pages.setPage(1);
                }}
              >
                <option value="name">Name (A–Z)</option>
                <option value="net-desc">Net pay (highest first)</option>
                <option value="net-asc">Net pay (lowest first)</option>
              </Select>
            </Field>
          </div>
        )}
      </Card>
      {shown.length === 0 ? (
        <Card className="print:hidden">
          <EmptyState
            icon={Users}
            title={r.records.length ? 'No staff match your search' : 'No staff on this payroll'}
          />
        </Card>
      ) : (
        <div className="print:hidden">
          <ul className="space-y-2.5" aria-label="Staff pay">
            {shown
              .filter((_, i) => pages.onPage(i))
              .map((rec) => (
                <StaffPayCard
                  key={rec.id}
                  record={rec}
                  onEdit={manage ? () => setEditing(rec) : undefined}
                  onRemove={manage ? () => removeRecord(rec) : undefined}
                />
              ))}
          </ul>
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
        </div>
      )}
      {/* The printed register: every staff member in a table. */}
      <table className="hidden min-w-full text-sm print:table">
        <thead className={theadClass}>
          <tr>
            <Th>Staff member</Th>
            <Th right>Gross</Th>
            <Th right>Deductions</Th>
            <Th right>Net pay</Th>
          </tr>
        </thead>
        <tbody className={tbodyClass}>
          {r.records.map((rec) => (
            <tr key={rec.id}>
              <Td>
                <div className="font-medium text-ink">{rec.employee.fullName}</div>
                <div className="text-xs text-ink-muted">
                  {rec.employee.employeeCode} · {rec.employee.designation}
                </div>
                <div className="text-xs text-ink-muted">
                  {rec.lines.map((l) => `${l.name} ${formatRupees(l.amount)}`).join(' · ') ||
                    'No amounts entered'}
                </div>
              </Td>
              <Td right>{formatRupees(rec.gross)}</Td>
              <Td right>{formatRupees(rec.deductions)}</Td>
              <Td right className="font-semibold">
                {formatRupees(rec.net)}
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
      {manage && missing.length > 0 && (
        <Card className="mt-3 p-3.5 sm:mt-4 sm:p-4 print:hidden">
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Add a staff member" htmlFor="pr-add">
              <Select id="pr-add" value={adding} onChange={(e) => setAdding(e.target.value)}>
                <option value="">Choose…</option>
                {missing.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.designation})
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              variant="secondary"
              disabled={!adding}
              onClick={() => {
                void doAction({ kind: 'add', runId: r.id, employeeId: adding }, 'Added.');
                setAdding('');
              }}
            >
              Add
            </Button>
          </div>
        </Card>
      )}
      {editing && <RecordModal run={r} record={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function RecordModal({
  run,
  record,
  onClose,
}: {
  run: PayrollRunItem;
  record: PayrollRecordItem;
  onClose: () => void;
}) {
  const components = useSalaryComponents();
  const action = usePayrollAction();
  const errs = useFormErrors();
  const [amounts, setAmounts] = useState<Record<string, string>>(
    Object.fromEntries(record.lines.map((l) => [l.salaryComponentId, l.amount.toString()])),
  );
  const visible = (components.data ?? []).filter((c) => c.isActive || amounts[c.id]);
  const num = (id: string) => Number(amounts[id] || 0) || 0;
  const total = (t: ComponentType) =>
    visible.filter((c) => c.componentType === t).reduce((s, c) => s + num(c.id), 0);
  const submit = async () => {
    errs.reset();
    try {
      await action.mutateAsync({
        kind: 'record',
        runId: run.id,
        recordId: record.id,
        body: {
          lines: visible
            .filter((c) => amounts[c.id])
            .map((c) => ({ salaryComponentId: c.id, amount: amounts[c.id] })),
        },
      });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  const column = (t: ComponentType, title: string) => (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-ink">{title}</h3>
      <div className="space-y-2">
        {visible
          .filter((c) => c.componentType === t)
          .map((c) => (
            <div key={c.id} className="grid grid-cols-[1fr_130px] items-center gap-2">
              <label htmlFor={`amt-${c.id}`} className="text-sm">
                {c.name}
              </label>
              <Input
                id={`amt-${c.id}`}
                inputMode="decimal"
                value={amounts[c.id] ?? ''}
                onChange={(e) => setAmounts({ ...amounts, [c.id]: e.target.value })}
              />
            </div>
          ))}
      </div>
      <p className="mt-2 text-right text-sm font-semibold">{formatRupees(total(t))}</p>
    </div>
  );
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={`${record.employee.fullName} — ${monthName(run.month)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={action.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {(errs.general || errs.fields.lines) && <Alert>{errs.general ?? errs.fields.lines}</Alert>}
        {components.isLoading ? (
          <PageSpinner />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {column('EARNING', 'Earnings')}
            {column('DEDUCTION', 'Deductions')}
          </div>
        )}
        <p className="rounded-md bg-surface p-3 text-right text-sm">
          Net pay: <strong>{formatRupees(total('EARNING') - total('DEDUCTION'))}</strong>
        </p>
        <p className="text-xs text-ink-muted">
          PF, ESI, professional tax and TDS are entered as amounts; nothing is calculated
          automatically.
        </p>
      </div>
    </Modal>
  );
}

// --- Components ------------------------------------------------------------------------------

export function SalaryComponentsPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.PAYROLL_MANAGE);
  const components = useSalaryComponents();
  const [editing, setEditing] = useState<SalaryComponentItem | 'new' | null>(null);
  return (
    <div className="max-w-3xl">
      <Link
        to="/admin/payroll"
        className="mb-3 inline-flex items-center gap-2 text-[15px] text-ink hover:text-brand-navy hover:underline sm:mb-4"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Payroll
      </Link>
      <OpsPageHeader
        icon={Layers}
        title="Salary components"
        description="The earning and deduction heads used on payslips."
        actions={
          manage && (
            <Button onClick={() => setEditing('new')} className="min-w-[11rem]">
              <Plus className="h-4 w-4" aria-hidden="true" /> New component
            </Button>
          )
        }
      />
      {components.isLoading ? (
        <PageSpinner />
      ) : !components.data?.length ? (
        <Card>
          <EmptyState icon={Layers} title="No salary components yet" />
        </Card>
      ) : (
        <ul className="space-y-2" aria-label="Salary components">
          {components.data.map((c) => (
            <ComponentRow
              key={c.id}
              component={c}
              onEdit={manage ? () => setEditing(c) : undefined}
            />
          ))}
        </ul>
      )}
      {editing && (
        <ComponentModal
          component={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

/** An icon and tile colour that suit a salary head (basic, DA, HRA, PF, ESI, tax…). */
function componentLook(c: SalaryComponentItem): [typeof Wallet, string] {
  const n = c.name.toLowerCase();
  if (/basic/.test(n)) return [Wallet, 'bg-blue-50 text-blue-700'];
  if (/dearness|\bda\b/.test(n)) return [Coins, 'bg-violet-50 text-violet-700'];
  if (/house|hra|rent/.test(n)) return [House, 'bg-amber-50 text-amber-600'];
  if (/convey|transport|travel/.test(n)) return [Car, 'bg-sky-50 text-sky-700'];
  if (/provident|\bpf\b/.test(n)) return [Umbrella, 'bg-violet-50 text-violet-700'];
  if (/esi|health|medical/.test(n)) return [HeartPulse, 'bg-rose-50 text-rose-600'];
  if (/professional/.test(n)) return [Percent, 'bg-green-50 text-green-700'];
  if (/income|tds/.test(n)) return [ReceiptText, 'bg-blue-50 text-blue-700'];
  if (/leave|lwp|absen/.test(n)) return [CalendarDays, 'bg-amber-50 text-amber-600'];
  return c.componentType === 'EARNING'
    ? [TrendingUp, 'bg-green-50 text-green-700']
    : [TrendingDown, 'bg-red-50 text-red-600'];
}

/** One salary head: icon, name, earning / deduction, in use or not, and Edit. */
function ComponentRow({
  component: c,
  onEdit,
}: {
  component: SalaryComponentItem;
  onEdit?: () => void;
}) {
  const [Icon, tone] = componentLook(c);
  return (
    <li className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/40 sm:p-3.5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold leading-snug text-brand-navy">{c.name}</span>
        <span className="block text-[13px] text-ink-muted">
          {c.componentType === 'EARNING' ? 'Earning' : 'Deduction'}
        </span>
      </span>
      <span className="h-8 w-px shrink-0 bg-gray-200" aria-hidden="true" />
      <span
        className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-ink-muted'}`}
      >
        {c.isActive ? 'In use' : 'Not in use'}
      </span>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${c.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-ink transition-colors hover:bg-blue-50 hover:text-brand-navy"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

function ComponentModal({
  component,
  onClose,
}: {
  component: SalaryComponentItem | null;
  onClose: () => void;
}) {
  const save = useSaveSalaryComponent();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    name: component?.name ?? '',
    componentType: component?.componentType ?? ('EARNING' as ComponentType),
    isActive: component?.isActive ?? true,
  });
  const submit = async () => {
    errs.reset();
    try {
      await save.mutateAsync({ id: component?.id, ...form });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={component ? `Edit ${component.name}` : 'New salary component'}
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
        <Field label="Name" htmlFor="sc-name" error={errs.fields.name} required>
          <Input
            id="sc-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Type" htmlFor="sc-type">
          <Select
            id="sc-type"
            value={form.componentType}
            onChange={(e) => setForm({ ...form, componentType: e.target.value as ComponentType })}
          >
            {COMPONENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'EARNING' ? 'Earning' : 'Deduction'}
              </option>
            ))}
          </Select>
        </Field>
        <Checkbox
          label="In use (shown when entering pay)"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
        />
      </div>
    </Modal>
  );
}

// --- Payslips --------------------------------------------------------------------------------

function PayslipView({ recordId, mine }: { recordId: string; mine: boolean }) {
  const slip = usePayslip(recordId, mine);
  if (slip.isLoading) return <PageSpinner />;
  if (!slip.data) return <Alert>{errorMessages(slip.error)[0]}</Alert>;
  const s = slip.data;
  const rows = Math.max(s.earnings.length, s.deductions.length);
  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link
          to={mine ? '/teacher/payslips' : '/admin/payroll'}
          className="inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {mine ? 'My payslips' : 'Payroll'}
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" /> Print payslip
        </Button>
      </div>
      <Card className="relative p-8 print:border-0 print:shadow-none">
        {s.status === 'DRAFT' && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="-rotate-12 rounded border-4 border-amber-500 px-6 py-2 text-5xl font-bold uppercase text-amber-500 opacity-30">
              Draft
            </span>
          </div>
        )}
        <div className="border-b border-gray-300 pb-4 text-center">
          <h1 className="text-xl font-bold text-brand-navy">{s.school.name}</h1>
          <p className="text-xs text-ink-muted">{s.school.address}</p>
          <p className="mt-3 text-sm font-semibold uppercase tracking-wide">
            Payslip for {monthName(s.month)}
          </p>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-ink-muted">Name</dt>
          <dd className="text-right font-medium">{s.employee.fullName}</dd>
          <dt className="text-ink-muted">Employee code</dt>
          <dd className="text-right">{s.employee.employeeCode}</dd>
          <dt className="text-ink-muted">Designation</dt>
          <dd className="text-right">
            {s.employee.designation}
            {s.employee.department && `, ${s.employee.department}`}
          </dd>
          <dt className="text-ink-muted">Date of joining</dt>
          <dd className="text-right">{formatDate(s.employee.joiningDate)}</dd>
          <dt className="text-ink-muted">Pay period</dt>
          <dd className="text-right">
            {formatDate(s.periodStart)} – {formatDate(s.periodEnd)}
          </dd>
        </dl>
        <table data-fit className="mt-6 min-w-full border border-gray-300 text-sm">
          <thead className="bg-surface">
            <tr>
              <th className="border border-gray-300 px-3 py-2 text-left">Earnings</th>
              <th className="border border-gray-300 px-3 py-2 text-right">₹</th>
              <th className="border border-gray-300 px-3 py-2 text-left">Deductions</th>
              <th className="border border-gray-300 px-3 py-2 text-right">₹</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, i) => (
              <tr key={i}>
                <td className="border border-gray-300 px-3 py-1.5">{s.earnings[i]?.name}</td>
                <td className="border border-gray-300 px-3 py-1.5 text-right">
                  {s.earnings[i] && formatRupees(s.earnings[i].amount)}
                </td>
                <td className="border border-gray-300 px-3 py-1.5">{s.deductions[i]?.name}</td>
                <td className="border border-gray-300 px-3 py-1.5 text-right">
                  {s.deductions[i] && formatRupees(s.deductions[i].amount)}
                </td>
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="border border-gray-300 px-3 py-2">Gross earnings</td>
              <td className="border border-gray-300 px-3 py-2 text-right">
                {formatRupees(s.gross)}
              </td>
              <td className="border border-gray-300 px-3 py-2">Total deductions</td>
              <td className="border border-gray-300 px-3 py-2 text-right">
                {formatRupees(s.totalDeductions)}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-4 text-right text-lg font-bold text-brand-navy">
          Net pay: {formatRupees(s.net)}
        </p>
        <p className="text-right text-sm italic text-ink-muted">{s.netInWords}</p>
        <p className="mt-10 text-xs text-ink-muted">This is a computer-generated payslip.</p>
      </Card>
    </div>
  );
}

export function PayslipPage() {
  const { recordId = '' } = useParams();
  return <PayslipView recordId={recordId} mine={false} />;
}

export function MyPayslipPage() {
  const { recordId = '' } = useParams();
  return <PayslipView recordId={recordId} mine />;
}

export function MyPayslipsPage() {
  const slips = useMyPayslips();
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="My payslips"
        description="Your payslips once the month's payroll is approved."
      />
      <Card>
        {slips.isLoading ? (
          <PageSpinner />
        ) : slips.isError ? (
          <div className="p-4">
            <Alert tone="info">{errorMessages(slips.error)[0]}</Alert>
          </div>
        ) : !slips.data?.length ? (
          <EmptyState title="No payslips yet" />
        ) : (
          <table className="min-w-full text-sm">
            <thead className={theadClass}>
              <tr>
                <Th>Month</Th>
                <Th right>Net pay</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody className={tbodyClass}>
              {slips.data.map((p) => (
                <tr key={p.id}>
                  <Td>{monthName(p.month)}</Td>
                  <Td right>{formatRupees(p.net)}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[p.status]}>{PAYROLL_STATUS_LABELS[p.status]}</Badge>
                  </Td>
                  <Td right>
                    <Link
                      to={`/teacher/payslips/${p.id}`}
                      className="text-sm font-medium text-brand-navy hover:underline"
                    >
                      View
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
