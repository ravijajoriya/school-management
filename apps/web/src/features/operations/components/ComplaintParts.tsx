import {
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUS_LABELS,
  type ComplaintItem,
  type ComplaintStatus,
} from '@school/shared';
import {
  CalendarDays,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleX,
  FileText,
  RefreshCw,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { formatDateTime } from '@/lib/format';

/** Colours and icon for each complaint status (tiles, pills, card accents). */
const LOOK: Record<
  ComplaintStatus,
  { icon: LucideIcon; tile: string; pill: string; bar: string; doc: string; bg: string }
> = {
  OPEN: {
    icon: CircleAlert,
    tile: 'bg-amber-100/70 text-amber-600',
    pill: 'bg-amber-100 text-amber-800',
    bar: 'border-l-amber-400',
    doc: 'bg-amber-50 text-amber-600',
    bg: 'from-amber-50/70',
  },
  IN_PROGRESS: {
    icon: RefreshCw,
    tile: 'bg-blue-100/70 text-blue-600',
    pill: 'bg-blue-100 text-blue-800',
    bar: 'border-l-blue-400',
    doc: 'bg-blue-50 text-blue-600',
    bg: 'from-blue-50/70',
  },
  RESOLVED: {
    icon: CircleCheck,
    tile: 'bg-green-100/70 text-green-700',
    pill: 'bg-green-100 text-green-800',
    bar: 'border-l-green-400',
    doc: 'bg-green-50 text-green-700',
    bg: 'from-green-50/70',
  },
  CLOSED: {
    icon: CircleX,
    tile: 'bg-gray-100 text-ink-muted',
    pill: 'bg-gray-100 text-ink-muted',
    bar: 'border-l-gray-300',
    doc: 'bg-gray-100 text-ink-muted',
    bg: 'from-gray-50',
  },
};

/** A count of complaints in one status; tapping it filters the list to that status. */
export function ComplaintStatusTile({
  status,
  count,
  active,
  onClick,
}: {
  status: ComplaintStatus;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  const look = LOOK[status];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-xl border bg-gradient-to-br to-white p-3 text-left shadow-sm shadow-gray-200/40 transition-colors sm:p-4 ${look.bg} ${active ? 'border-brand-navy ring-2 ring-brand-navy/15' : 'border-gray-200/80 hover:border-brand-navy/30'}`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${look.tile}`}
      >
        <look.icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13.5px] text-ink">{COMPLAINT_STATUS_LABELS[status]}</span>{' '}
        <span className="block text-[22px] font-bold leading-tight text-brand-navy">{count}</span>
      </span>
    </button>
  );
}

/** One complaint: reference, status, subject, who raised it and when; opens the complaint. */
export function ComplaintCard({ complaint: c }: { complaint: ComplaintItem }) {
  const look = LOOK[c.status];
  return (
    <li>
      <Link
        to={`/admin/complaints/${c.id}`}
        className={`flex items-center gap-3 rounded-xl border border-l-4 border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/40 transition-colors hover:border-brand-navy/30 sm:p-4 ${look.bar}`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-lg ${look.doc}`}
        >
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-bold tracking-tight text-brand-navy">
              {c.referenceNumber}
            </span>
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${look.pill}`}
            >
              {COMPLAINT_STATUS_LABELS[c.status]}
            </span>
          </span>
          <span className="mt-0.5 block text-[15px] font-semibold leading-snug text-ink">
            {c.subject}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[12.5px] text-ink-muted">
            {c.submittedByName && (
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                From {c.submittedByName}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {formatDateTime(c.createdAt)}
            </span>
            <span className="hidden sm:inline">
              {COMPLAINT_CATEGORY_LABELS[c.category]}
              {c.assignedTo ? ` · Assigned to ${c.assignedTo.fullName}` : ' · Not assigned'}
            </span>
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </Link>
    </li>
  );
}
