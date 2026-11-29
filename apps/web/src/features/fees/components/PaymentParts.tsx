import {
  CHEQUE_STATUS_LABELS,
  PAYMENT_MODE_LABELS,
  PAYMENT_STATUS_LABELS,
  formatRupees,
  type PaymentListItem,
} from '@school/shared';
import {
  CalendarDays,
  Coins,
  CreditCard,
  Landmark,
  ReceiptText,
  RotateCcw,
  UserRound,
} from 'lucide-react';
import type { InputHTMLAttributes } from 'react';
import { Link } from 'react-router';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';
import { formatDate } from '@/lib/format';

const money = (n: number) => formatRupees(n);

/** Date field with a calendar icon and its label inside the box (From / To). */
export function DateBox({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-gold/40">
      <CalendarDays className="h-[18px] w-[18px] shrink-0 text-ink" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] leading-tight text-ink-muted">{label}</span>
        <input
          type="date"
          {...props}
          className="relative block w-full min-w-0 border-0 bg-transparent p-0 text-base text-ink focus:outline-none focus:ring-0 sm:text-sm [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
      </span>
    </label>
  );
}

function Pill({ tone, children }: { tone: string; children: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold sm:text-xs ${tone}`}
    >
      {children}
    </span>
  );
}

const CHEQUE_TONE = {
  PENDING: 'bg-amber-100 text-amber-800',
  CLEARED: 'bg-green-100 text-green-700',
  BOUNCED: 'bg-red-100 text-red-700',
} as const;

/** One payment: receipt, date · recorder, status, student, amount, mode / cheque, actions. */
export function PaymentCard({
  payment: p,
  actions,
  quickAction,
}: {
  payment: PaymentListItem;
  actions: RowMenuItem[];
  /** One prominent action (e.g. mark a pending cheque bounced). */
  quickAction?: { label: string; onClick: () => void };
}) {
  const cancelled = p.status !== 'POSTED';
  const cheque = p.paymentMode === 'CHEQUE';
  const label = p.receiptNumber ?? p.paymentNumber;
  return (
    <li
      aria-label={label}
      className="relative rounded-2xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 has-[[aria-expanded=true]]:z-30 sm:p-4"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-11 sm:w-11">
          <ReceiptText className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <Link
            to={`/admin/fees/receipts/${p.id}`}
            className="block truncate text-[13px] font-bold tracking-tight text-brand-navy hover:underline sm:text-[15px] sm:tracking-normal"
          >
            {label}
          </Link>
          <p className="truncate text-[11.5px] text-ink-muted sm:text-[13px]">
            {formatDate(p.paymentDate)} · by {p.recordedBy}
          </p>
        </div>
        <div className="shrink-0">
          <Pill tone={cancelled ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}>
            {PAYMENT_STATUS_LABELS[p.status]}
          </Pill>
        </div>
        <div className="-mr-1.5 -mt-1 shrink-0">
          <RowMenu label={`Actions for ${label}`} items={actions} />
        </div>
      </div>

      {p.chequeStatus && (
        <div className="-mt-0.5 flex justify-end pr-8">
          <Pill tone={CHEQUE_TONE[p.chequeStatus]}>{CHEQUE_STATUS_LABELS[p.chequeStatus]}</Pill>
        </div>
      )}

      <div className="mt-2.5 flex items-start gap-3">
        <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <div className="min-w-0">
          <Link
            to={`/admin/fees/students/${p.student.id}`}
            className="block truncate text-[14.5px] font-semibold text-ink hover:underline sm:text-base"
          >
            {p.student.fullName}
          </Link>
          <p className="text-[12px] text-ink-muted sm:text-[13px]">
            {p.student.admissionNumber} · {p.student.className} – {p.student.sectionName}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center border-t border-gray-100 pt-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Coins className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted sm:text-xs">Amount</p>
            <p
              className={`text-[16px] font-bold leading-tight sm:text-lg ${cancelled ? 'text-ink-muted line-through' : 'text-brand-navy'}`}
            >
              {money(p.amountReceived)}
            </p>
          </div>
        </div>
        <span className="mx-2 h-9 w-px shrink-0 bg-gray-100" aria-hidden="true" />
        <div className="flex min-w-0 flex-1 items-center gap-2.5" title={p.bankName ?? undefined}>
          {cheque ? (
            <Landmark className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          ) : (
            <CreditCard className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted sm:text-xs">{cheque ? 'Cheque' : 'Mode'}</p>
            <p className="truncate text-[14px] font-semibold text-ink sm:text-[15px]">
              {cheque
                ? (p.referenceNumber ?? '—')
                : PAYMENT_MODE_LABELS[p.paymentMode].replace(' / UPI', '')}
            </p>
          </div>
        </div>
        {quickAction && (
          <>
            <span className="mx-2 h-9 w-px shrink-0 bg-gray-100" aria-hidden="true" />
            <button
              type="button"
              onClick={quickAction.onClick}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[12.5px] font-medium text-brand-navy ring-1 ring-blue-100 hover:bg-blue-100 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {quickAction.label}
            </button>
          </>
        )}
      </div>
    </li>
  );
}
