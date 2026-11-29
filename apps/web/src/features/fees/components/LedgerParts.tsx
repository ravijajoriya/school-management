import {
  ADJUSTMENT_TYPE_LABELS,
  CHEQUE_STATUS_LABELS,
  DUE_STATUS_LABELS,
  PAYMENT_MODE_LABELS,
  PAYMENT_STATUS_LABELS,
  formatRupees,
  type DueItem,
  type LedgerTotals,
  type PaymentListItem,
  type StudentLedger,
} from '@school/shared';
import {
  BadgePercent,
  Ban,
  Bus,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  FileText,
  Gavel,
  GraduationCap,
  Layers,
  Receipt,
  Trash2,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import {
  InitialsAvatar,
  RowMenu,
  SearchBox,
  type RowMenuItem,
} from '@/components/common/ListParts';
import { Button, Modal } from '@/components/ui';
import { useStudents } from '@/features/admin/people-api';
import { formatDate } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';

const money = (n: number) => formatRupees(n);

/* ------------------------------------------------------------------ totals */

function TotalTile({
  icon: Icon,
  tone,
  label,
  value,
  valueClass = 'text-brand-navy',
}: {
  icon: LucideIcon;
  tone: [string, string];
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div
      className={`flex min-w-0 items-center gap-2.5 rounded-xl p-2.5 sm:gap-3 sm:p-3.5 ${tone[0]}`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/70 sm:h-11 sm:w-11 ${tone[1]}`}
      >
        <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11.5px] text-ink sm:text-sm">{label}</p>
        <p className={`truncate text-[17px] font-bold leading-tight sm:text-xl ${valueClass}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

export function LedgerTotalsTiles({ totals: t }: { totals: LedgerTotals }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
      <TotalTile
        icon={Layers}
        tone={['bg-blue-50', 'text-blue-600']}
        label="Billed"
        value={money(t.billed)}
      />
      <TotalTile
        icon={Gavel}
        tone={['bg-violet-50', 'text-violet-600']}
        label="Fines"
        value={money(t.fines)}
      />
      <TotalTile
        icon={BadgePercent}
        tone={['bg-green-50', 'text-green-600']}
        label="Concessions"
        value={`−${money(t.reductions)}`}
      />
      <TotalTile
        icon={CreditCard}
        tone={['bg-sky-50', 'text-sky-600']}
        label="Paid"
        value={money(t.paid)}
      />
      <TotalTile
        icon={Wallet}
        tone={['bg-red-50', 'text-red-600']}
        label="Balance"
        value={money(t.balance)}
        valueClass={t.balance > 0 ? 'text-red-700' : 'text-green-700'}
      />
      <TotalTile
        icon={Clock}
        tone={['bg-amber-50', 'text-amber-600']}
        label="Overdue"
        value={money(t.overdue)}
        valueClass={t.overdue > 0 ? 'text-red-700' : 'text-brand-navy'}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ dues */

function feeLook(d: DueItem): [LucideIcon, string] {
  const name = `${d.feeHead.code} ${d.feeHead.name} ${d.description}`;
  if (/tuition/i.test(name)) return [GraduationCap, 'bg-blue-50 text-blue-600'];
  if (/exam/i.test(name)) return [FileText, 'bg-amber-50 text-amber-600'];
  if (/annual/i.test(name)) return [CalendarDays, 'bg-violet-50 text-violet-600'];
  if (/transport|bus|van/i.test(name)) return [Bus, 'bg-orange-50 text-orange-600'];
  return [Receipt, 'bg-gray-100 text-gray-600'];
}

/** "15 Jan" with the year below it on phones. */
function ShortDate({ iso }: { iso: string }) {
  const [day, month, year] = formatDate(iso).split(' ');
  return (
    <>
      <span className="whitespace-nowrap">
        {day} {month}
      </span>{' '}
      <span className="whitespace-nowrap">{year}</span>
    </>
  );
}

/** Dues: fee (with its adjustments), due date, billed, paid, balance; › opens the details. */
export function DuesTable({ dues, onOpen }: { dues: DueItem[]; onOpen: (d: DueItem) => void }) {
  return (
    <table data-fit className="w-full text-[12.5px] sm:text-sm">
      <thead className="bg-surface text-left text-[10px] uppercase text-ink-muted sm:text-xs sm:tracking-wide">
        <tr>
          <th className="py-2 pl-3.5 pr-1 font-semibold sm:pl-5">Fee</th>
          <th className="px-1 py-2 font-semibold">Due date</th>
          <th className="px-1 py-2 text-right font-semibold">Billed</th>
          <th className="px-1 py-2 text-right font-semibold">Paid</th>
          <th className="px-1 py-2 text-center font-semibold">Balance</th>
          <th className="w-6 pr-1 sm:w-8 sm:pr-2">
            <span className="sr-only">Details</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {dues.map((d) => {
          const [Icon, tone] = feeLook(d);
          const adjusted = d.fines - d.reductions;
          return (
            <tr key={d.id} aria-label={d.description}>
              <td className="py-2 pl-3.5 pr-1 sm:pl-5">
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${tone}`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block leading-snug text-ink">{d.description}</span>
                    {adjusted !== 0 && (
                      <span className="block text-[11px] text-ink-muted">
                        Adjusted {adjusted > 0 ? '+' : '−'}
                        {money(Math.abs(adjusted))}
                      </span>
                    )}
                  </span>
                </span>
              </td>
              <td
                className={`px-1 py-2 leading-snug ${d.overdue ? 'font-medium text-red-700' : 'text-ink-muted'}`}
              >
                {d.dueDate ? <ShortDate iso={d.dueDate} /> : '—'}
                {d.overdue && <span className="block text-[11px]">overdue</span>}
              </td>
              <td className="whitespace-nowrap px-1 py-2 text-right">{money(d.amountDue)}</td>
              <td className="whitespace-nowrap px-1 py-2 text-right">
                {d.paid ? money(d.paid) : '—'}
              </td>
              <td className="px-1 py-2 text-center">
                <span
                  className={`inline-block whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11.5px] font-semibold sm:px-2 sm:text-xs ${
                    d.balance > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}
                  title={DUE_STATUS_LABELS[d.status]}
                >
                  {money(d.balance)}
                </span>
                <span className="sr-only"> {DUE_STATUS_LABELS[d.status]}</span>
              </td>
              <td className="py-2 pr-1 text-right sm:pr-2">
                <button
                  type="button"
                  onClick={() => onOpen(d)}
                  className="rounded-md p-0.5 text-ink-muted hover:bg-gray-100 hover:text-ink sm:p-1"
                  aria-label={`Details for ${d.description}`}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-2">
      <p className="text-[11px] text-ink-muted">{label}</p>
      <p className="font-semibold text-ink">{children}</p>
    </div>
  );
}

/** A due's details: amounts, status, adjustments; Adjust / Delete when allowed. */
export function DueSheet({
  due: d,
  onClose,
  onAdjust,
  onDelete,
}: {
  due: DueItem;
  onClose: () => void;
  onAdjust?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      title={d.description}
      description={`${DUE_STATUS_LABELS[d.status]}${d.dueDate ? ` · due ${formatDate(d.dueDate)}` : ''}${d.overdue ? ' · overdue' : ''}`}
      footer={
        (onAdjust || onDelete) && (
          <>
            {onDelete && (
              <Button variant="secondary" onClick={onDelete} className="flex-1 sm:flex-none">
                <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" /> Delete
              </Button>
            )}
            {onAdjust && (
              <Button onClick={onAdjust} className="flex-1 sm:flex-none">
                Adjust
              </Button>
            )}
          </>
        )
      }
    >
      <div className="grid grid-cols-2 gap-2 text-sm">
        <Fact label="Billed">{money(d.amountDue)}</Fact>
        <Fact label="Adjusted">
          {d.fines || d.reductions ? money(d.fines - d.reductions) : '—'}
        </Fact>
        <Fact label="Paid">{d.paid ? money(d.paid) : '—'}</Fact>
        <Fact label="Balance">
          <span className={d.balance > 0 ? 'text-red-700' : 'text-green-700'}>
            {money(d.balance)}
          </span>
        </Fact>
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        {d.fromStructure ? 'Billed from the class fee plan.' : 'One-off charge.'}
      </p>
      {d.adjustments.length > 0 && (
        <div className="mt-3">
          <p className="text-sm font-semibold text-brand-navy">Adjustments</p>
          <ul className="mt-1 divide-y divide-gray-100 text-sm">
            {d.adjustments.map((a) => (
              <li key={a.id} className="py-2">
                <p className="font-medium text-ink">
                  {ADJUSTMENT_TYPE_LABELS[a.adjustmentType]}{' '}
                  {a.adjustmentType === 'FINE' ? '+' : '−'}
                  {money(a.amount)}
                </p>
                <p className="text-xs text-ink-muted">
                  {a.reason} · {a.approvedBy}, {formatDate(a.effectiveDate)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ payments */

function paymentLook(p: PaymentListItem): [LucideIcon, string, string] {
  if (p.status !== 'POSTED')
    return [
      p.chequeStatus === 'BOUNCED' ? CircleX : Ban,
      'bg-red-50 text-red-600',
      p.chequeStatus === 'BOUNCED' ? CHEQUE_STATUS_LABELS.BOUNCED : PAYMENT_STATUS_LABELS[p.status],
    ];
  if (p.chequeStatus === 'PENDING')
    return [Clock, 'bg-amber-50 text-amber-600', CHEQUE_STATUS_LABELS.PENDING];
  if (p.chequeStatus === 'CLEARED') return [CircleCheck, 'bg-green-50 text-green-600', 'Cleared'];
  return [CircleCheck, 'bg-green-50 text-green-600', 'Received'];
}

/** One payment: amount · mode · date, receipt / ref, what it paid, status, ⋮ actions. */
export function PaymentRow({
  payment: p,
  actions,
}: {
  payment: PaymentListItem;
  actions: RowMenuItem[];
}) {
  const [Icon, tone, label] = paymentLook(p);
  const cancelled = p.status !== 'POSTED';
  const pill = cancelled
    ? 'bg-red-100 text-red-700'
    : p.chequeStatus === 'PENDING'
      ? 'bg-amber-100 text-amber-800'
      : 'bg-green-100 text-green-700';
  return (
    <li
      aria-label={`Payment ${p.receiptNumber ?? p.paymentNumber}`}
      className="relative flex items-start gap-3 px-3.5 py-3 has-[[aria-expanded=true]]:z-30 sm:px-5"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`text-[13px] font-semibold sm:text-[15px] ${cancelled ? 'text-ink-muted line-through' : 'text-ink'}`}
        >
          {money(p.amountReceived)} · {PAYMENT_MODE_LABELS[p.paymentMode]} ·{' '}
          {formatDate(p.paymentDate)}
        </p>
        <p
          className="text-[11.5px] text-ink-muted sm:text-xs"
          title={`Recorded by ${p.recordedBy}`}
        >
          {p.receiptNumber ?? p.paymentNumber}
          {p.referenceNumber && ` · Ref ${p.referenceNumber}`}
        </p>
        {p.allocations.length > 0 && (
          <p className="text-[11.5px] text-ink-muted sm:text-xs">
            {p.allocations.map((a) => `${a.description} ${money(a.amount)}`).join(' · ')}
          </p>
        )}
      </div>
      <span
        className={`mt-0.5 shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${pill}`}
      >
        {label}
      </span>
      <div className="-mr-1.5 shrink-0">
        <RowMenu
          label={`Actions for payment ${p.receiptNumber ?? p.paymentNumber}`}
          items={actions}
        />
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ statement */

type Line = { date: string; text: string; note?: string; debit: number; credit: number };

/** Chronological statement: charges and fines add, concessions and payments reduce. */
export function LedgerStatement({ ledger: l }: { ledger: StudentLedger }) {
  const lines: Line[] = [];
  for (const d of l.dues) {
    lines.push({
      date: d.dueDate ?? '',
      text: d.description,
      note: 'Billed',
      debit: d.amountDue,
      credit: 0,
    });
    for (const a of d.adjustments) {
      const fine = a.adjustmentType === 'FINE';
      lines.push({
        date: a.effectiveDate,
        text: `${ADJUSTMENT_TYPE_LABELS[a.adjustmentType]} — ${d.description}`,
        note: a.reason,
        debit: fine ? a.amount : 0,
        credit: fine ? 0 : a.amount,
      });
    }
  }
  for (const p of l.payments.filter((x) => x.status === 'POSTED'))
    lines.push({
      date: p.paymentDate,
      text: `Payment · ${PAYMENT_MODE_LABELS[p.paymentMode]}`,
      note: p.receiptNumber ?? p.paymentNumber,
      debit: 0,
      credit: p.amountReceived,
    });
  lines.sort((a, b) => a.date.localeCompare(b.date) || b.debit - a.debit);
  let balance = 0;
  const rows = lines.map((x) => {
    balance = Math.round((balance + x.debit - x.credit) * 100) / 100;
    return { ...x, balance };
  });
  if (!rows.length)
    return <p className="px-3.5 py-4 text-sm text-ink-muted sm:px-5">Nothing billed yet.</p>;
  return (
    <>
      <table className="min-w-full text-[12.5px] sm:text-sm">
        <thead className="bg-surface text-left text-[10px] uppercase text-ink-muted sm:text-xs sm:tracking-wide">
          <tr>
            <th className="py-2 pl-3.5 pr-2 font-semibold sm:pl-5">Date</th>
            <th className="px-2 py-2 font-semibold">Details</th>
            <th className="px-2 py-2 text-right font-semibold">Debit</th>
            <th className="px-2 py-2 text-right font-semibold">Credit</th>
            <th className="py-2 pl-2 pr-3.5 text-right font-semibold sm:pr-5">Balance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="whitespace-nowrap py-2 pl-3.5 pr-2 text-ink-muted sm:pl-5">
                {r.date ? formatDate(r.date) : '—'}
              </td>
              <td className="px-2 py-2">
                <span className="block text-ink">{r.text}</span>
                {r.note && <span className="block text-[11px] text-ink-muted">{r.note}</span>}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-right">
                {r.debit ? money(r.debit) : ''}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-right text-green-700">
                {r.credit ? money(r.credit) : ''}
              </td>
              <td className="whitespace-nowrap py-2 pl-2 pr-3.5 text-right font-semibold sm:pr-5">
                {money(r.balance)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Outside the table so it stays in view while the table scrolls sideways on phones. */}
      <div className="flex items-center justify-between border-t border-gray-200 bg-surface px-3.5 py-2.5 font-bold text-brand-navy sm:px-5">
        <span>Balance now</span>
        <span>{money(l.totals.balance)}</span>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ change student */

/** Find another student and open their fee ledger. */
export function StudentPickerModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search);
  const results = useStudents({ search: debounced, pageSize: 8 });
  return (
    <Modal open onClose={onClose} title="Change student" description="Open another student's fees.">
      <SearchBox
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Name, admission no. or phone"
        aria-label="Find student"
        autoFocus
      />
      {debounced && (
        <ul className="mt-3 divide-y divide-gray-100">
          {results.data?.items.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left hover:bg-surface"
                onClick={() => {
                  onClose();
                  navigate(`/admin/fees/students/${s.id}`);
                }}
              >
                <InitialsAvatar name={s.fullName} className="h-9 w-9 text-xs" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{s.fullName}</span>
                  <span className="block text-xs text-ink-muted">
                    {s.admissionNumber} ·{' '}
                    {s.enrolment
                      ? `${s.enrolment.className} – ${s.enrolment.sectionName}`
                      : 'Not enrolled'}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {results.data && !results.data.items.length && (
            <li className="py-2 text-sm text-ink-muted">No students found.</li>
          )}
        </ul>
      )}
    </Modal>
  );
}
