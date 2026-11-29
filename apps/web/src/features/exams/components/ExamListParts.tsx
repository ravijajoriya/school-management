import {
  EXAM_STATUS_LABELS,
  EXAM_TYPE_LABELS,
  type ExamStatus,
  type ExaminationItem,
} from '@school/shared';
import {
  CalendarClock,
  Check,
  ChevronDown,
  FileText,
  GraduationCap,
  Hourglass,
  PencilLine,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';
import { Card } from '@/components/ui';
import { formatDate, shortDateRange } from '@/lib/format';

const STATUS_LOOK: Record<ExamStatus, { icon: LucideIcon; pill: string; tile: string }> = {
  DRAFT: { icon: PencilLine, pill: 'bg-gray-100 text-gray-600', tile: 'bg-gray-100 text-gray-500' },
  SCHEDULED: {
    icon: CalendarClock,
    pill: 'bg-blue-100 text-blue-700',
    tile: 'bg-blue-50 text-blue-600',
  },
  MARKS_ENTRY: {
    icon: Hourglass,
    pill: 'bg-amber-100 text-amber-700',
    tile: 'bg-amber-50 text-amber-600',
  },
  FINALIZED: {
    icon: Check,
    pill: 'bg-green-100 text-green-700',
    tile: 'bg-green-50 text-green-600',
  },
};

/** Status pill with an icon (Draft, Scheduled, Marks entry open, Finalised). */
export function ExamStatusPill({ status }: { status: ExamStatus }) {
  const look = STATUS_LOOK[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${look.pill}`}
    >
      <look.icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
      {EXAM_STATUS_LABELS[status]}
    </span>
  );
}

const examDates = (e: ExaminationItem) =>
  e.startDate ? shortDateRange(e.startDate, e.endDate) : 'Dates not set';

/** One exam: icon, name, dates · papers, marks progress, status, ⋮ menu. The row opens the exam. */
export function ExamRow({ exam: e }: { exam: ExaminationItem }) {
  const look = STATUS_LOOK[e.status];
  const items: RowMenuItem[] = [
    { label: 'Open exam', icon: FileText, to: `/admin/exams/${e.id}` },
    ...(e.status === 'MARKS_ENTRY' || e.status === 'FINALIZED'
      ? [{ label: 'Results', icon: Trophy, to: `/admin/exams/${e.id}/results` }]
      : []),
  ];
  return (
    <li className="relative flex items-center gap-2.5 px-3 py-2.5 transition-colors last:rounded-b-xl hover:bg-surface has-[[aria-expanded=true]]:z-30 sm:gap-3 sm:px-4 sm:py-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${look.tile}`}
      >
        <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          to={`/admin/exams/${e.id}`}
          className="block truncate text-[13.5px] font-bold text-ink after:absolute after:inset-0 after:content-[''] sm:text-[15px]"
          title={`${e.name} (${EXAM_TYPE_LABELS[e.examType]})`}
        >
          {e.name}
        </Link>
        <p className="text-[11.5px] text-ink-muted sm:text-[13px]">
          <span
            title={
              e.startDate
                ? `${formatDate(e.startDate)}${e.endDate ? ` – ${formatDate(e.endDate)}` : ''}`
                : undefined
            }
            className="whitespace-nowrap"
          >
            {examDates(e)} ·
          </span>{' '}
          <span className="whitespace-nowrap">
            {e.subjects.length} paper{e.subjects.length === 1 ? '' : 's'}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        {e.status === 'MARKS_ENTRY' && (
          <span className="order-2 whitespace-nowrap text-[10.5px] text-ink-muted sm:order-1 sm:text-xs">
            {e.progress.approved}/{e.progress.expected} marks approved
          </span>
        )}
        <span className="order-1 sm:order-2">
          <ExamStatusPill status={e.status} />
        </span>
      </div>
      <div className="relative z-10 -mr-1.5 shrink-0">
        <RowMenu label={`Actions for ${e.name}`} items={items} />
      </div>
    </li>
  );
}

/** Collapsible card of one class's exams. */
export function ClassExamsCard({
  className,
  exams,
  defaultOpen,
}: {
  className: string;
  exams: ExaminationItem[];
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <Card className="relative has-[li_[aria-expanded=true]]:z-30">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors sm:px-4 sm:py-3 ${
            open ? 'rounded-t-xl bg-blue-50/70' : 'rounded-xl hover:bg-gray-50'
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-brand-navy sm:h-9 sm:w-9">
            <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="flex-1 text-[15px] font-bold text-brand-navy sm:text-base">
            {className}
          </span>
          <span className="rounded-full bg-blue-100/70 px-2.5 py-0.5 text-[11.5px] font-medium text-ink sm:text-xs">
            {exams.length} exam{exams.length === 1 ? '' : 's'}
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-ink transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      <ul id={id} hidden={!open} className="divide-y divide-gray-100">
        {exams.map((e) => (
          <ExamRow key={e.id} exam={e} />
        ))}
      </ul>
    </Card>
  );
}

const TILE_TONES = {
  blue: ['bg-blue-50', 'text-blue-600'],
  amber: ['bg-amber-50', 'text-amber-600'],
  green: ['bg-green-50', 'text-green-600'],
  violet: ['bg-violet-50', 'text-violet-600'],
} as const;

/** Count tile: icon left, number and label right. */
export function ExamStatTile({
  icon: Icon,
  tone,
  value,
  label,
  title,
}: {
  icon: LucideIcon;
  tone: keyof typeof TILE_TONES;
  value: number;
  label: string;
  title?: string;
}) {
  const [bg, fg] = TILE_TONES[tone];
  return (
    <div
      className={`flex min-w-0 flex-col items-start gap-1 rounded-xl px-2 py-2 sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3 ${bg}`}
      title={title}
    >
      <Icon className={`h-5 w-5 shrink-0 sm:h-7 sm:w-7 ${fg}`} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-lg font-bold leading-tight text-brand-navy sm:text-2xl">{value}</p>
        <p className="truncate text-[10.5px] text-ink sm:text-sm">{label}</p>
      </div>
    </div>
  );
}

/** Clipboard with ticks and a graduation cap (Examinations header). */
export function ExamsIllustration() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="exam-cap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect x="18" y="16" width="64" height="86" rx="8" fill="#1d4ed8" />
      <rect x="24" y="24" width="52" height="72" rx="4" fill="#ffffff" />
      <rect x="38" y="10" width="24" height="12" rx="4" fill="#1e40af" />
      <circle cx="50" cy="12" r="3" fill="#ffffff" />
      {[38, 54, 70].map((y) => (
        <g key={y}>
          <circle cx="33" cy={y} r="4.5" fill="#22c55e" />
          <path
            d={`M30.8 ${y} l1.6 1.6 l3 -3.2`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="42" y={y - 2.5} width="26" height="2.2" rx="1.1" fill="#cbd5e1" />
          <rect x="42" y={y + 1.5} width="18" height="2.2" rx="1.1" fill="#e2e8f0" />
        </g>
      ))}
      {/* cap */}
      <path d="M86 66l-28 11 28 11 28-11z" fill="url(#exam-cap)" />
      <path d="M72 84v10c0 4 6 7 14 7s14-3 14-7V84l-14 5z" fill="#1e40af" />
      <path d="M110 79v14" stroke="#f0a500" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="107.5" y="92" width="5" height="8" rx="1.5" fill="#f0a500" />
    </svg>
  );
}
