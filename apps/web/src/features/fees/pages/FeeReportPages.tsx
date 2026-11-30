import {
  ADJUSTMENT_TYPE_LABELS,
  ADJUSTMENT_TYPES,
  CHEQUE_STATUS_LABELS,
  CHEQUE_STATUSES,
  PAYMENT_MODE_LABELS,
  PAYMENT_MODES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_SORT_LABELS,
  PAYMENT_SORTS,
  PAYMENT_STATUSES,
  PERMISSIONS,
  formatRupees,
  type ChequeStatus,
  type PaymentListItem,
  type PaymentMode,
  type PaymentSort,
  type PaymentStatus,
} from '@school/shared';
import {
  Activity,
  ArrowDownWideNarrow,
  BadgePercent,
  FileText,
  Filter,
  Gavel,
  Gift,
  CalendarDays,
  ChartColumn,
  Clock,
  Coins,
  Layers,
  Tag,
  TriangleAlert,
  UsersRound,
  ChevronDown,
  CircleCheck,
  CircleX,
  CreditCard,
  IndianRupee,
  Landmark,
  Printer,
  ReceiptText,
  RotateCcw,
  UserRound,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  PageSpinner,
  Pagination,
  Select,
} from '@/components/ui';
import { YearPicker } from '@/features/admin/components/YearPicker';
import { useSectionOptions, useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { formatDate, todayIso } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import {
  useCollectionReport,
  useConcessionReport,
  useDuesReport,
  usePaymentActions,
  usePayments,
} from '../fees-api';
import { CancelPaymentModal } from './FeeLedgerPages';
import { DateBox, PaymentCard } from '../components/PaymentParts';
import { IconSelect, SearchBox, type RowMenuItem } from '@/components/common/ListParts';
import { usePagination } from '@/lib/use-pagination';
import { useRowPages } from '@/lib/use-row-pages';
import { usePrompt } from '@/lib/dialogs';

const money = (n: number) => formatRupees(n);
const firstOfMonth = () => `${todayIso().slice(0, 7)}-01`;

// --- Payments list -------------------------------------------------------------------------

export function PaymentsPage() {
  const prompt = usePrompt();
  const { can } = useAuth();
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(todayIso());
  const [paymentMode, setMode] = useState<PaymentMode | ''>('');
  const [status, setStatus] = useState<PaymentStatus | ''>('');
  const [chequeStatus, setCheque] = useState<ChequeStatus | ''>('');
  const [sort, setSort] = useState<PaymentSort>('newest');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const list = usePayments({
    search: useDebouncedValue(search),
    from,
    to,
    paymentMode: paymentMode || undefined,
    status: status || undefined,
    chequeStatus: chequeStatus || undefined,
    sort: sort === 'newest' ? undefined : sort,
    page,
    pageSize,
  });
  const actions = usePaymentActions();
  const [cancelling, setCancelling] = useState<PaymentListItem | null>(null);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const reset =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      setPage(1);
    };
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setMessage(null);
    try {
      await fn();
      setMessage({ tone: 'success', text: ok });
    } catch (e) {
      setMessage({ tone: 'error', text: errorMessages(e)[0] });
    }
  };
  const bounce = async (p: PaymentListItem) => {
    const reason = await prompt({
      title: 'Mark cheque as bounced',
      label: 'Reason',
      defaultValue: 'Insufficient funds',
      confirmLabel: 'Mark bounced',
      tone: 'danger',
    });
    if (reason !== null)
      void run(
        () => actions.bounced.mutateAsync({ id: p.id, reason }),
        `Cheque ${p.referenceNumber} bounced — the dues are payable again.`,
      );
  };
  const pendingCheque = (p: PaymentListItem) =>
    p.status === 'POSTED' && p.chequeStatus === 'PENDING';
  const menu = (p: PaymentListItem): RowMenuItem[] => [
    { label: 'Receipt', icon: ReceiptText, to: `/admin/fees/receipts/${p.id}` },
    { label: 'Student fees', icon: UserRound, to: `/admin/fees/students/${p.student.id}` },
    ...(pendingCheque(p) && can(PERMISSIONS.FEES_COLLECT)
      ? [
          {
            label: 'Mark cheque cleared',
            icon: CircleCheck,
            onSelect: () =>
              run(() => actions.cleared.mutateAsync(p.id), `Cheque ${p.referenceNumber} cleared.`),
          },
        ]
      : []),
    ...(pendingCheque(p) && can(PERMISSIONS.FEES_VOID)
      ? [{ label: 'Mark cheque bounced', icon: CircleX, danger: true, onSelect: () => bounce(p) }]
      : []),
    ...(p.status === 'POSTED' && can(PERMISSIONS.FEES_VOID)
      ? [
          {
            label: 'Void / reverse',
            icon: RotateCcw,
            danger: true,
            onSelect: () => setCancelling(p),
          },
        ]
      : []),
  ];
  const total = list.data?.total ?? 0;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 sm:mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
          Payments & Receipts
        </h1>
        <span
          className="mt-1.5 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
          aria-hidden="true"
        />
        <p className="mt-2 text-[13px] leading-snug text-ink-muted sm:text-base">
          Every payment recorded, with its receipt. Void or reversed payments stay listed.
        </p>
        {can(PERMISSIONS.FEES_COLLECT) && (
          <Link
            to="/admin/fees/collect"
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-navy-light"
          >
            <IndianRupee className="h-4 w-4" aria-hidden="true" /> Collect fees
          </Link>
        )}
      </div>
      {message && (
        <div className="mb-3">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <Card className="mb-3 space-y-2.5 p-3 sm:mb-4 sm:p-4">
        <SearchBox
          placeholder="Student, receipt or cheque no."
          value={search}
          onChange={(e) => reset(setSearch)(e.target.value)}
          aria-label="Search payments"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <DateBox
            label="From date"
            value={from}
            max={to || undefined}
            onChange={(e) => reset(setFrom)(e.target.value)}
            aria-label="From"
          />
          <DateBox
            label="To date"
            value={to}
            min={from || undefined}
            onChange={(e) => reset(setTo)(e.target.value)}
            aria-label="To"
          />
          <IconSelect
            icon={CreditCard}
            value={paymentMode}
            onChange={(e) => reset(setMode)(e.target.value as PaymentMode | '')}
            aria-label="Mode"
          >
            <option value="">All modes</option>
            {PAYMENT_MODES.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_MODE_LABELS[m]}
              </option>
            ))}
          </IconSelect>
          <IconSelect
            icon={Activity}
            value={status}
            onChange={(e) => reset(setStatus)(e.target.value as PaymentStatus | '')}
            aria-label="Status"
          >
            <option value="">Any status</option>
            {PAYMENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {PAYMENT_STATUS_LABELS[st]}
              </option>
            ))}
          </IconSelect>
          <IconSelect
            icon={Landmark}
            value={chequeStatus}
            onChange={(e) => reset(setCheque)(e.target.value as ChequeStatus | '')}
            aria-label="Cheque status"
            className="col-span-2"
          >
            <option value="">Any cheque status</option>
            {CHEQUE_STATUSES.map((st) => (
              <option key={st} value={st}>
                {CHEQUE_STATUS_LABELS[st]}
              </option>
            ))}
          </IconSelect>
        </div>
      </Card>

      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <p className="text-[13px] text-ink sm:text-sm">
          <strong>{total}</strong> payment{total === 1 ? '' : 's'} found
        </p>
        <label className="relative inline-flex items-center gap-1.5 text-[13px] text-ink sm:text-sm">
          <ArrowDownWideNarrow className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <span className="text-ink-muted">Sort:</span>
          <select
            value={sort}
            onChange={(e) => reset(setSort)(e.target.value as PaymentSort)}
            aria-label="Sort payments"
            className="appearance-none border-0 bg-transparent py-0 pl-0 pr-5 text-[13px] font-medium text-ink focus:outline-none focus:ring-0 sm:text-sm"
          >
            {PAYMENT_SORTS.map((o) => (
              <option key={o} value={o}>
                {PAYMENT_SORT_LABELS[o]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-0 h-4 w-4 text-ink-muted"
            aria-hidden="true"
          />
        </label>
      </div>

      {list.isLoading ? (
        <PageSpinner />
      ) : !list.data?.items.length ? (
        <Card>
          <EmptyState title="No payments match" />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Payments">
          {list.data.items.map((p) => (
            <PaymentCard
              key={p.id}
              payment={p}
              actions={menu(p)}
              quickAction={
                pendingCheque(p) && can(PERMISSIONS.FEES_VOID)
                  ? { label: 'Bounced', onClick: () => bounce(p) }
                  : undefined
              }
            />
          ))}
        </ul>
      )}
      {list.data && total > 0 && (
        <Card className="mt-3 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </Card>
      )}
      {cancelling && (
        <CancelPaymentModal payment={cancelling} onClose={() => setCancelling(null)} />
      )}
    </div>
  );
}

// --- Reports -------------------------------------------------------------------------------

type Tab = 'dues' | 'collection' | 'concessions';

export function FeeReportsPage() {
  const [tab, setTab] = useState<Tab>('dues');
  const tabs: [Tab, string, typeof Layers][] = [
    ['dues', 'Outstanding dues', Layers],
    ['collection', 'Collection', IndianRupee],
    ['concessions', 'Concessions & fines', Tag],
  ];
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 sm:mb-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy ring-1 ring-blue-100 sm:h-12 sm:w-12 print:hidden">
            <ChartColumn className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
              Fee Reports
            </h1>
            <span
              className="mt-1 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
              aria-hidden="true"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => window.print()}
            className="shrink-0 print:hidden"
          >
            <Printer className="h-4 w-4" aria-hidden="true" /> Print
          </Button>
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-ink-muted sm:text-base">
          Who owes what, what was collected (by day, mode and fee head), and concessions given.
        </p>
      </div>
      <div role="tablist" className="mb-3 grid grid-cols-3 gap-2 sm:mb-4 sm:flex print:hidden">
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-center text-[12.5px] font-semibold leading-tight shadow-sm ring-1 transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
              tab === key
                ? 'bg-brand-navy text-white ring-brand-navy'
                : 'bg-white text-ink ring-gray-200 hover:bg-gray-50'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      {tab === 'dues' ? (
        <DuesReportView />
      ) : tab === 'collection' ? (
        <CollectionView />
      ) : (
        <ConcessionsView />
      )}
    </div>
  );
}

function DuesReportView() {
  const { years, yearId, setYearId } = useYearSelection();
  const sections = useSectionOptions(yearId);
  const [sectionId, setSectionId] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(true);
  const report = useDuesReport({
    academicYearId: yearId,
    sectionId: sectionId || undefined,
    overdueOnly,
  });
  const r = report.data;
  const pages = useRowPages(r?.rows.length ?? 0);
  // Class, parent phone and overdue: desktop and print only (phones show the design's four columns).
  const wide = 'hidden lg:table-cell print:table-cell';
  return (
    <>
      <Card className="mb-3 space-y-3 p-3 sm:mb-4 sm:p-4 print:hidden">
        <div className="grid gap-2.5 sm:max-w-xl sm:grid-cols-2">
          <SelectBox icon={CalendarDays} label="Academic year">
            <YearPicker
              yearId={yearId}
              onChange={(id) => {
                setYearId(id);
                setSectionId('');
                pages.setPage(1);
              }}
              years={years.data}
              className={boxSelect}
            />
          </SelectBox>
          <SelectBox icon={UsersRound} label="Class">
            <Select
              value={sectionId}
              onChange={(e) => {
                setSectionId(e.target.value);
                pages.setPage(1);
              }}
              aria-label="Class & section"
              className={boxSelect}
            >
              <option value="">All classes</option>
              {sections.options.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.label}
                </option>
              ))}
            </Select>
          </SelectBox>
        </div>
        <Checkbox
          label="Only students with overdue fees"
          checked={overdueOnly}
          onChange={(e) => {
            setOverdueOnly(e.target.checked);
            pages.setPage(1);
          }}
        />
      </Card>
      {report.isLoading ? (
        <PageSpinner />
      ) : !r ? null : (
        <>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:mb-4 sm:gap-3 lg:grid-cols-5">
            <ReportTile icon={Coins} tone="blue" label="Billed" value={money(r.totals.billed)} />
            <ReportTile
              icon={Tag}
              tone="amber"
              label="Concessions"
              value={money(r.totals.reductions)}
            />
            <ReportTile
              icon={CircleCheck}
              tone="green"
              label="Collected"
              value={money(r.totals.paid)}
              valueClass="text-green-700"
            />
            <ReportTile
              icon={Layers}
              tone="rose"
              label="Outstanding"
              value={money(r.totals.balance)}
              valueClass={r.totals.balance > 0 ? 'text-red-700' : undefined}
            />
            <ReportTile
              icon={TriangleAlert}
              tone="red"
              label="Overdue"
              value={money(r.totals.overdue)}
              valueClass={r.totals.overdue > 0 ? 'text-red-700' : undefined}
            />
          </div>
          <Card className="overflow-hidden">
            {r.rows.length === 0 ? (
              <EmptyState
                title={
                  overdueOnly
                    ? 'No overdue fees — everyone is up to date'
                    : 'No dues for this selection'
                }
              />
            ) : (
              <table data-fit className="w-full text-[12.5px] sm:text-sm">
                <thead className="bg-surface text-left text-[10.5px] uppercase text-ink-muted sm:text-xs sm:tracking-wide">
                  <tr>
                    <th className="py-3 pl-3 pr-2 font-semibold sm:pl-4">Student</th>
                    <th className={`px-2 py-3 font-semibold ${wide}`}>Class</th>
                    <th className={`px-2 py-3 font-semibold ${wide}`}>Parent phone</th>
                    <th className="px-1.5 py-3 text-right font-semibold sm:px-2">Billed</th>
                    <th className="px-1.5 py-3 text-right font-semibold sm:px-2">Paid</th>
                    <th className="py-3 pl-1.5 pr-3 text-right font-semibold sm:px-2">
                      Outstanding
                    </th>
                    <th className={`py-3 pl-2 pr-4 text-right font-semibold ${wide}`}>Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {r.rows.map((row, i) => (
                    // Rows on other pages stay in the page for printing, hidden on screen.
                    <tr
                      key={row.enrolmentId}
                      className={pages.onPage(i) ? '' : 'hidden print:table-row'}
                    >
                      <td className="py-2.5 pl-3 pr-2 sm:pl-4">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 sm:h-9 sm:w-9 print:hidden">
                            <UserRound className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <Link
                              to={`/admin/fees/students/${row.studentId}`}
                              className="block font-semibold leading-snug text-ink hover:text-brand-navy hover:underline"
                            >
                              {row.fullName}
                            </Link>
                            <span className="block text-[11.5px] text-ink-muted sm:text-xs">
                              {row.admissionNumber}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className={`px-2 py-2.5 text-ink-muted ${wide}`}>
                        {row.className} – {row.sectionName}
                        {row.rollNumber ? ` · ${row.rollNumber}` : ''}
                      </td>
                      <td className={`px-2 py-2.5 text-ink-muted ${wide}`}>
                        {row.primaryPhone ? (
                          <a href={`tel:${row.primaryPhone}`} className="hover:underline">
                            {row.primaryPhone}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap px-1.5 py-2.5 text-right sm:px-2">
                        {money(row.billed)}
                      </td>
                      <td className="whitespace-nowrap px-1.5 py-2.5 text-right sm:px-2">
                        {money(row.paid)}
                      </td>
                      <td className="py-2.5 pl-1.5 pr-3 text-right sm:px-2">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 font-bold ${
                            row.balance > 0
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {money(row.balance)}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap py-2.5 pl-2 pr-4 text-right ${wide} ${row.overdue > 0 ? 'font-semibold text-red-700' : 'text-ink-muted'}`}
                      >
                        {money(row.overdue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {r.rows.length > 0 && <ReportPagination pages={pages} />}
          </Card>
        </>
      )}
    </>
  );
}

/** Borderless select inside a SelectBox. */
const boxSelect =
  'w-full !border-0 !bg-transparent !py-0 !pl-0 !pr-6 !shadow-none !ring-0 focus:!ring-0';

/** A select with an icon and a small label inside the box (Academic year, Class). */
function SelectBox({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Layers;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-gold/40">
      <Icon className="h-[18px] w-[18px] shrink-0 text-ink" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] leading-tight text-ink-muted">{label}</span>
        {children}
      </div>
    </div>
  );
}

const TILE_TONES = {
  blue: ['bg-blue-50', 'text-blue-600'],
  amber: ['bg-amber-50', 'text-amber-600'],
  green: ['bg-green-50', 'text-green-600'],
  rose: ['bg-rose-50', 'text-rose-600'],
  red: ['bg-red-50', 'text-red-600'],
  violet: ['bg-violet-50', 'text-violet-600'],
} as const;

function ReportTile({
  icon: Icon,
  tone,
  label,
  value,
  valueClass = 'text-brand-navy',
}: {
  icon: typeof Layers;
  tone: keyof typeof TILE_TONES;
  label: string;
  value: string;
  valueClass?: string;
}) {
  const [bg, fg] = TILE_TONES[tone];
  return (
    <div
      className={`flex min-w-0 items-center gap-2.5 rounded-xl p-2.5 ring-1 ring-white sm:gap-3 sm:p-3.5 ${bg}`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 sm:h-11 sm:w-11 ${fg}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[12px] text-ink sm:text-sm">{label}</p>
        <p className={`truncate text-[17px] font-bold leading-tight sm:text-xl ${valueClass}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

/** Pagination under a report table (not printed: the print shows every row). */
function ReportPagination({ pages }: { pages: ReturnType<typeof useRowPages> }) {
  return (
    <div className="print:hidden">
      <Pagination
        page={pages.page}
        totalPages={pages.totalPages}
        total={pages.total}
        onChange={pages.setPage}
        pageSize={pages.pageSize}
        onPageSizeChange={pages.setPageSize}
      />
    </div>
  );
}

function DateRange({
  from,
  to,
  setFrom,
  setTo,
}: {
  from: string;
  to: string;
  setFrom: (v: string) => void;
  setTo: (v: string) => void;
}) {
  return (
    <Card className="mb-3 flex items-end gap-3 p-3 sm:mb-4 sm:p-4 print:hidden">
      <CalendarDays className="mb-3 h-6 w-6 shrink-0 text-brand-navy" aria-hidden="true" />
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 sm:max-w-md">
        <Field label="From" htmlFor="rep-from">
          <Input
            id="rep-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
          />
        </Field>
        <Field label="To" htmlFor="rep-to">
          <Input
            id="rep-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
          />
        </Field>
      </div>
    </Card>
  );
}

/** Stack of coins with a sparkle (Collection summary). */
function CoinsIllustration() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" className="h-full w-full">
      <ellipse cx="54" cy="52" rx="50" ry="34" fill="#dbeafe" opacity="0.8" />
      {[
        [30, 62],
        [30, 54],
        [56, 66],
        [56, 58],
        [56, 50],
        [56, 42],
        [56, 34],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect
            x={x - 14}
            y={y}
            width="28"
            height="8"
            rx="4"
            fill="#bfdbfe"
            stroke="#1e3a8a"
            strokeWidth="2.2"
          />
          <ellipse cx={x} cy={y} rx="14" ry="4" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2.2" />
        </g>
      ))}
      <path
        d="M78 14l3 8M90 20l-6 5M94 33h-8"
        stroke="#2563eb"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Collapsible card with a tinted header: label (count) and amount rows. */
function BreakdownCard({
  icon: Icon,
  title,
  rows,
  empty,
}: {
  icon: typeof Layers;
  title: string;
  rows: { key: string; label: string; count?: number; total: number }[];
  empty: string;
}) {
  const [open, setOpen] = useState(true);
  const id = `breakdown-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Card className="overflow-hidden">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center gap-3 bg-blue-50/60 px-3.5 py-2.5 text-left sm:px-4 print:bg-transparent"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="flex-1 text-[15px] font-bold text-brand-navy sm:text-base">{title}</span>
          <ChevronDown
            className={`h-5 w-5 text-ink transition-transform duration-200 print:hidden ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div id={id} className={open ? '' : 'hidden print:block'}>
        {rows.length ? (
          <ul className="divide-y divide-gray-100 px-3.5 sm:px-4">
            {rows.map((r) => (
              <li key={r.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="text-ink">
                  {r.label}
                  {r.count !== undefined && <span className="text-ink-muted"> ({r.count})</span>}
                </span>
                <span className="font-semibold text-brand-navy">{money(r.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3.5 py-3 text-sm text-ink-muted sm:px-4">{empty}</p>
        )}
      </div>
    </Card>
  );
}

function CollectionView() {
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(todayIso());
  const report = useCollectionReport(from, to);
  const r = report.data;
  return (
    <>
      <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
      {report.isLoading ? (
        <PageSpinner />
      ) : !r ? null : (
        <div className="space-y-3 sm:space-y-4">
          <Card className="p-3 sm:p-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-16 w-20 shrink-0 sm:h-20 sm:w-28 print:hidden">
                <CoinsIllustration />
              </div>
              <span className="h-14 w-px shrink-0 bg-gray-200 print:hidden" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-ink sm:text-sm">Total collected</p>
                <p className="truncate text-2xl font-bold leading-tight text-green-700 sm:text-3xl">
                  {money(r.total)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 ring-1 ring-blue-100">
                <ReceiptText className="h-6 w-6 text-brand-navy" aria-hidden="true" />
                <div>
                  <p className="text-[11.5px] text-ink sm:text-xs">Receipts</p>
                  <p className="text-lg font-bold leading-tight text-brand-navy">{r.receipts}</p>
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
              <div className="flex min-w-0 items-center gap-2 rounded-xl bg-amber-50 p-2.5 sm:gap-2.5 sm:p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-amber-600 sm:h-9 sm:w-9">
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] leading-tight text-ink sm:text-xs">
                    Cheques awaiting clearance
                  </p>
                  <p className="mt-0.5 text-[15px] font-bold text-brand-navy sm:text-lg">
                    {money(r.chequesPending.total)} ({r.chequesPending.count})
                  </p>
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-2 rounded-xl bg-violet-50 p-2.5 sm:gap-2.5 sm:p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-violet-600 sm:h-9 sm:w-9">
                  <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] leading-tight text-ink sm:text-xs">
                    Voided / reversed
                  </p>
                  <p className="mt-0.5 text-[15px] font-bold text-brand-navy sm:text-lg">
                    {money(r.cancelled.total)} ({r.cancelled.count})
                  </p>
                </div>
              </div>
            </div>
          </Card>
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
            <BreakdownCard
              icon={CreditCard}
              title="By payment mode"
              empty="Nothing collected."
              rows={r.byMode.map((m) => ({
                key: m.paymentMode,
                label: PAYMENT_MODE_LABELS[m.paymentMode],
                count: m.count,
                total: m.total,
              }))}
            />
            <BreakdownCard
              icon={Layers}
              title="By fee head"
              empty="Nothing collected."
              rows={r.byFeeHead.map((h) => ({ key: h.feeHead, label: h.feeHead, total: h.total }))}
            />
            <BreakdownCard
              icon={CalendarDays}
              title="By day"
              empty="Nothing collected."
              rows={r.byDay.map((d) => ({
                key: d.date,
                label: formatDate(d.date),
                count: d.count,
                total: d.total,
              }))}
            />
          </div>
        </div>
      )}
    </>
  );
}

const ADJ_LOOK: Record<
  (typeof ADJUSTMENT_TYPES)[number],
  { icon: typeof Layers; tone: keyof typeof TILE_TONES; pill: string }
> = {
  CONCESSION: { icon: BadgePercent, tone: 'green', pill: 'bg-green-100 text-green-700' },
  DISCOUNT: { icon: Tag, tone: 'blue', pill: 'bg-blue-100 text-blue-700' },
  FINE: { icon: Gavel, tone: 'amber', pill: 'bg-amber-100 text-amber-800' },
  WAIVER: { icon: Gift, tone: 'violet', pill: 'bg-violet-100 text-violet-700' },
};

function ConcessionsView() {
  const [from, setFrom] = useState(
    `${todayIso().slice(0, 4)}-04-01` <= todayIso()
      ? `${todayIso().slice(0, 4)}-04-01`
      : `${Number(todayIso().slice(0, 4)) - 1}-04-01`,
  );
  const [to, setTo] = useState(todayIso());
  const [type, setType] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(true);
  const report = useConcessionReport(from, to, type || undefined);
  const r = report.data;
  const pages = useRowPages(r?.rows.length ?? 0);
  const reset =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      pages.setPage(1);
    };
  return (
    <>
      <Card className="mb-3 overflow-hidden sm:mb-4 print:hidden">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="conc-filters"
          className="flex w-full items-center gap-3 bg-blue-50/60 px-3.5 py-2.5 text-left sm:px-4"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-navy shadow-sm">
            <Filter className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex-1 text-[15px] font-bold text-brand-navy sm:text-base">Filters</span>
          <ChevronDown
            className={`h-5 w-5 text-ink transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        <div id="conc-filters" hidden={!filtersOpen} className="space-y-3 p-3 sm:p-4">
          <div className="flex items-end gap-3">
            <CalendarDays className="mb-3 h-6 w-6 shrink-0 text-brand-navy" aria-hidden="true" />
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 sm:max-w-md">
              <Field label="From" htmlFor="rep-from">
                <Input
                  id="rep-from"
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(e) => reset(setFrom)(e.target.value)}
                />
              </Field>
              <Field label="To" htmlFor="rep-to">
                <Input
                  id="rep-to"
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(e) => reset(setTo)(e.target.value)}
                />
              </Field>
            </div>
          </div>
          <Select
            value={type}
            onChange={(e) => reset(setType)(e.target.value)}
            aria-label="Type"
            className="sm:max-w-xs"
          >
            <option value="">All types</option>
            {ADJUSTMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {ADJUSTMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </div>
      </Card>
      {report.isLoading ? (
        <PageSpinner />
      ) : !r ? null : (
        <div className="space-y-3 sm:space-y-4">
          <Card className="grid grid-cols-2 gap-2 p-2.5 sm:gap-3 sm:p-3 lg:grid-cols-4">
            {ADJUSTMENT_TYPES.map((t) => (
              <ReportTile
                key={t}
                icon={ADJ_LOOK[t].icon}
                tone={ADJ_LOOK[t].tone}
                label={ADJUSTMENT_TYPE_LABELS[t]}
                value={money(r.totals[t])}
              />
            ))}
          </Card>
          <Card className="overflow-hidden">
            <h3 className="flex items-center gap-3 border-b border-gray-100 px-3.5 py-3 sm:px-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand-navy">
                <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="text-[15px] font-bold text-brand-navy sm:text-base">
                Transactions <span className="font-medium text-ink-muted">({r.rows.length})</span>
              </span>
            </h3>
            {r.rows.length === 0 ? (
              <EmptyState title="No concessions or fines in this period" />
            ) : (
              <ul className="divide-y divide-gray-100" aria-label="Concessions and fines">
                {r.rows.map((row, i) => {
                  const [day, month, year] = formatDate(row.effectiveDate).split(' ');
                  return (
                    <li
                      key={row.id}
                      className={`flex gap-3 px-3.5 py-3 sm:px-4 ${pages.onPage(i) ? '' : 'hidden print:flex'}`}
                    >
                      <p className="w-14 shrink-0 border-r border-gray-100 pr-2 text-[13px] leading-snug text-ink sm:w-20 sm:text-sm">
                        <span className="whitespace-nowrap">
                          {day} {month}
                        </span>{' '}
                        <span className="whitespace-nowrap">{year}</span>
                      </p>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <Link
                            to={`/admin/fees/students/${row.student.id}`}
                            className="min-w-0 flex-1 truncate text-[14px] font-bold text-brand-navy hover:underline sm:text-[15px]"
                          >
                            {row.student.fullName}
                          </Link>
                          <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-0.5 text-[14px] font-bold text-brand-navy sm:text-[15px]">
                            {row.adjustmentType === 'FINE' ? '+' : ''}
                            {money(row.amount)}
                          </span>
                        </div>
                        <p className="text-[12.5px] leading-snug text-ink-muted sm:text-[13px]">
                          {row.student.className} – {row.student.sectionName} · {row.due}
                        </p>
                        {row.reason && (
                          <p className="text-[12px] italic leading-snug text-ink-muted">
                            “{row.reason}”
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold sm:text-xs ${ADJ_LOOK[row.adjustmentType].pill}`}
                          >
                            {ADJUSTMENT_TYPE_LABELS[row.adjustmentType]}
                          </span>
                          <span className="text-[11.5px] text-ink-muted sm:text-xs">
                            Approved by: {row.approvedBy}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {r.rows.length > 0 && (
              <div className="border-t border-gray-100">
                <ReportPagination pages={pages} />
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
