import type { DailyReportRow } from '@school/shared';
import { ChevronRight, CircleCheck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

/** A coloured summary tile: icon, label and count (daily attendance summary). */
export function SummaryTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  tone: 'blue' | 'green' | 'red' | 'violet';
}) {
  const look = {
    blue: 'from-blue-50 to-blue-100/70 text-blue-600',
    green: 'from-green-50 to-green-100/60 text-green-600',
    red: 'from-red-50 to-red-100/60 text-red-600',
    violet: 'from-violet-50 to-violet-100/70 text-violet-600',
  }[tone];
  return (
    <div
      className={`flex flex-col items-center rounded-xl bg-gradient-to-br px-1 py-2.5 text-center sm:py-4 ${look}`}
    >
      <Icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
      <p className="mt-1 text-[12px] text-ink sm:text-sm">{label}</p>
      <p className="text-xl font-bold leading-tight text-brand-navy sm:text-2xl">{value}</p>
    </div>
  );
}

const CHIP = {
  P: ['Present', 'bg-green-50 text-green-700'],
  A: ['Absent', 'bg-red-50 text-red-600'],
  L: ['Late', 'bg-violet-50 text-violet-600'],
} as const;

function CountChip({ k, n }: { k: keyof typeof CHIP; n: number }) {
  const [label, tone] = CHIP[k];
  return (
    <span
      title={label}
      className={`inline-flex min-w-[1.625rem] items-center justify-center gap-0.5 rounded-md px-1 py-0.5 sm:gap-1 text-[11.5px] sm:min-w-[2.75rem] sm:px-2 sm:text-sm ${tone}`}
    >
      <span className="font-medium">{k}</span>
      <strong className="text-ink">{n}</strong>
      <span className="sr-only"> {label.toLowerCase()}</span>
    </span>
  );
}

/** Marking status of a class for the day: no students, not marked, partly or fully marked. */
function MarkStatus({ row }: { row: DailyReportRow }) {
  const base =
    'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11.5px] font-medium sm:px-3 sm:py-1 sm:text-sm';
  if (row.total === 0)
    return <span className={`${base} bg-gray-100 text-ink-muted`}>No students</span>;
  if (row.marked === 0)
    return <span className={`${base} bg-amber-100 text-amber-800`}>Not marked</span>;
  if (row.marked < row.total)
    return (
      <span className={`${base} bg-blue-50 text-blue-700`}>
        {row.marked}/{row.total} marked
      </span>
    );
  return (
    <span className={`${base} bg-green-50 text-green-800`}>
      <CircleCheck
        className="hidden h-4 w-4 shrink-0 fill-green-600 text-white sm:block"
        aria-hidden="true"
      />
      Marked{row.percentage === null ? '' : ` (${row.percentage}%)`}
    </span>
  );
}

/** One class in the daily report: class & teacher, P / A / L counts, status; opens the sheet. */
export function DailyClassRow({ row, date }: { row: DailyReportRow; date: string }) {
  const name = `${row.className} – ${row.sectionName}`;
  return (
    <li>
      <Link
        to={`/admin/attendance?sectionId=${row.sectionId}&date=${date}`}
        className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 py-2 transition-colors hover:border-brand-navy/30 hover:bg-surface sm:gap-4 sm:px-4 sm:py-3"
      >
        <span className="w-[5.75rem] min-w-0 sm:w-56 sm:shrink-0">
          <span className="block truncate text-[14px] font-bold leading-tight text-brand-navy sm:text-base">
            {name}
          </span>
          <span className="block truncate text-[12px] leading-snug text-ink-muted sm:text-sm">
            {row.classTeacher ?? 'No class teacher'}
          </span>
          {row.classTeacherOnLeave && (
            <span className="mt-0.5 inline-block rounded bg-amber-100 px-1 text-[10px] font-medium text-amber-800 sm:text-xs">
              On leave
            </span>
          )}
        </span>
        <span className="h-8 w-px shrink-0 bg-gray-200" aria-hidden="true" />
        <span className="flex shrink-0 gap-0.5 sm:gap-2">
          <CountChip k="P" n={row.present} />
          <CountChip k="A" n={row.absent} />
          <CountChip k="L" n={row.late} />
        </span>
        <span className="ml-auto shrink-0">
          <MarkStatus row={row} />
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink sm:h-5 sm:w-5" aria-hidden="true" />
      </Link>
    </li>
  );
}
