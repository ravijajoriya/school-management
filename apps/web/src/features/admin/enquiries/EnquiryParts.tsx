import {
  ENQUIRY_STATUS_LABELS,
  type EnquiryListItem,
  type EnquiryStatus,
  type EnquirySummary,
} from '@school/shared';
import {
  AlarmClock,
  Ban,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  GraduationCap,
  Phone,
  Sparkle,
  UserRound,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { InitialsAvatar } from '@/components/common/ListParts';
import { formatDate, formatDateTime } from '@/lib/format';

/** Icon and colours for each enquiry status. */
const STATUS_LOOK: Record<EnquiryStatus, { icon: LucideIcon; pill: string; iconTone: string }> = {
  NEW: { icon: Sparkle, pill: 'bg-amber-50 text-amber-800', iconTone: 'text-amber-500' },
  CONTACTED: { icon: Phone, pill: 'bg-blue-50 text-blue-800', iconTone: 'text-blue-600' },
  VISIT_SCHEDULED: {
    icon: CalendarDays,
    pill: 'bg-violet-50 text-violet-800',
    iconTone: 'text-violet-600',
  },
  ADMISSION_CONFIRMED: {
    icon: UserRoundCheck,
    pill: 'bg-emerald-50 text-emerald-800',
    iconTone: 'text-emerald-600',
  },
  NOT_INTERESTED: { icon: Ban, pill: 'bg-gray-100 text-gray-700', iconTone: 'text-gray-500' },
  CLOSED: { icon: CircleCheck, pill: 'bg-green-50 text-green-800', iconTone: 'text-green-600' },
};

export function EnquiryStatusPill({ status }: { status: EnquiryStatus }) {
  const { icon: Icon, pill, iconTone } = STATUS_LOOK[status];
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold sm:text-[13px] ${pill}`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${iconTone}`} aria-hidden="true" />
      <span className="truncate">{ENQUIRY_STATUS_LABELS[status]}</span>
    </span>
  );
}

/**
 * One enquiry in the queue: reference, initials, child and parent with phone, status and class;
 * the whole card opens the enquiry. On phones the status and class sit under the name.
 */
export function EnquiryCard({ item, now }: { item: EnquiryListItem; now?: Date }) {
  const [shownAt] = useState(() => Date.now());
  const overdue =
    !!item.nextFollowUpAt && new Date(item.nextFollowUpAt).getTime() <= (now?.getTime() ?? shownAt);
  return (
    <li>
      <Link
        to={`/admin/enquiries/${item.id}`}
        className="flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white p-2.5 shadow-sm shadow-gray-200/50 transition-colors hover:border-brand-navy/30 hover:bg-blue-50/20 sm:gap-4 sm:p-3"
      >
        <div className="flex shrink-0 flex-col items-center gap-1.5 self-start sm:min-w-[7rem] sm:self-center">
          <InitialsAvatar
            name={item.studentName}
            className="h-11 w-11 text-[15px] sm:h-12 sm:w-12 sm:text-base"
          />
          <span className="whitespace-nowrap rounded-md bg-violet-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-violet-800 sm:px-2 sm:text-[11.5px]">
            {item.referenceNumber}
          </span>
        </div>
        <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-bold leading-tight text-brand-navy sm:text-[17px]">
              {item.studentName}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink sm:text-sm">
              <UserRound className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              <span className="truncate">{item.guardianName}</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink sm:text-sm">
              <Phone className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              {item.phone}
            </p>
            {overdue && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-red-700">
                <AlarmClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Follow-up due {formatDateTime(item.nextFollowUpAt)}
              </p>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-0 sm:w-44 sm:shrink-0 sm:flex-col sm:items-start sm:gap-1.5">
            <EnquiryStatusPill status={item.status} />
            <span className="inline-flex items-center gap-1.5 text-[13px] text-ink sm:pl-1 sm:text-sm">
              <GraduationCap className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              {item.classSought.name}
            </span>
          </div>
          <div className="hidden w-48 shrink-0 space-y-1 text-[13px] text-ink-muted lg:block">
            <p>Received {formatDate(item.submittedAt)}</p>
            <p className="truncate">
              {item.assignedTo ? `Assigned to ${item.assignedTo.fullName}` : 'Unassigned'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </Link>
    </li>
  );
}

const COUNT_TILES = [
  {
    key: '',
    label: 'Total',
    icon: Users,
    tile: 'bg-blue-50/80 ring-blue-100',
    tone: 'bg-blue-100/80 text-blue-600',
  },
  {
    key: 'NEW',
    label: 'New',
    icon: Sparkle,
    tile: 'bg-amber-50/80 ring-amber-100',
    tone: 'bg-amber-100/80 text-amber-500',
  },
  {
    key: 'CONTACTED',
    label: 'Contacted',
    icon: Phone,
    tile: 'bg-violet-50/80 ring-violet-100',
    tone: 'bg-violet-100/80 text-violet-600',
  },
  {
    key: 'CLOSED',
    label: 'Closed',
    icon: Check,
    tile: 'bg-green-50/80 ring-green-100',
    tone: 'bg-green-100/80 text-green-600',
  },
] as const;

/** Total / New / Contacted / Closed counts; each tile also filters the list to that status. */
export function EnquiryCounts({
  summary,
  active,
  onPick,
}: {
  summary: EnquirySummary;
  active: EnquiryStatus | '';
  onPick: (status: EnquiryStatus | '') => void;
}) {
  const total = Object.values(summary.byStatus).reduce((a, b) => a + b, 0);
  return (
    <div
      role="group"
      aria-label="Enquiry counts"
      className="mb-3 grid grid-cols-2 gap-2.5 sm:mb-4 sm:grid-cols-4 sm:gap-3"
    >
      {COUNT_TILES.map(({ key, label, icon: Icon, tile, tone }) => {
        const n = key ? summary.byStatus[key] : total;
        const on = !!key && key === active;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={on}
            aria-label={`${label}: ${n}${key ? ` (show ${label.toLowerCase()} only)` : ' (show all)'}`}
            onClick={() => onPick(key)}
            className={`flex min-w-0 items-center gap-3 rounded-xl p-3 text-left shadow-sm shadow-gray-200/50 transition-shadow ${tile} ${on ? 'ring-2 ring-brand-navy/60' : 'ring-1 hover:ring-brand-navy/30'}`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[20px] font-bold leading-tight text-brand-navy">{n}</span>
              <span className="block truncate text-[13.5px] text-ink sm:text-sm">{label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
