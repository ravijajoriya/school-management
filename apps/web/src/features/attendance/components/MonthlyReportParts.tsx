import { ATTENDANCE_LOW_THRESHOLD, type MonthlyReportRow } from '@school/shared';
import { ChevronRight, GraduationCap, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

/** A summary tile with its icon beside the label and the value below (monthly attendance). */
export function MonthStatTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  tone: 'blue' | 'green' | 'red';
}) {
  const [bg, fg, val] = {
    blue: ['from-blue-50 to-blue-100/70', 'text-blue-600', 'text-brand-navy'],
    green: ['from-green-50 to-green-100/60', 'text-green-600', 'text-green-700'],
    red: ['from-red-50 to-orange-50', 'text-red-600', 'text-brand-navy'],
  }[tone];
  return (
    <div className={`min-w-0 rounded-xl bg-gradient-to-br p-2.5 sm:p-4 ${bg}`}>
      <div className="flex min-h-[1.8rem] items-center gap-1.5 sm:min-h-0 sm:gap-2.5">
        <Icon className={`h-5 w-5 shrink-0 sm:h-6 sm:w-6 ${fg}`} aria-hidden="true" />
        <p className="min-w-0 text-[11.5px] leading-tight text-ink sm:text-sm">{label}</p>
      </div>
      <p className={`mt-1 text-xl font-bold leading-tight sm:mt-1.5 sm:text-2xl ${val}`}>{value}</p>
    </div>
  );
}

/** One class in the monthly report: students, average %, students below the threshold; opens the register. */
export function MonthlyClassRow({ row, month }: { row: MonthlyReportRow; month: string }) {
  const name = `${row.className} – ${row.sectionName}`;
  const pct = row.averagePercentage;
  return (
    <li>
      <Link
        to={`/admin/attendance/register?sectionId=${row.sectionId}&month=${month}`}
        className="group flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-2.5 transition-colors hover:border-brand-navy/30 hover:bg-surface sm:gap-4 sm:px-4 sm:py-3"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 sm:h-11 sm:w-11">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="w-[5.25rem] min-w-0 sm:w-64 sm:shrink-0">
          <span className="block truncate text-[14px] font-bold leading-tight text-brand-navy sm:text-base">
            {name}
          </span>
          <span className="block truncate text-[12px] leading-snug text-ink-muted sm:text-sm">
            {row.students} {row.students === 1 ? 'student' : 'students'}
            <span className="hidden sm:inline"> · {row.workingDays} day(s) marked</span>
          </span>
        </span>
        <span className="h-8 w-px shrink-0 bg-gray-200" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 items-center justify-around gap-1.5">
          <span
            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[12.5px] font-semibold sm:px-3 sm:py-1 sm:text-sm ${
              pct === null
                ? 'bg-gray-100 text-ink-muted'
                : pct < ATTENDANCE_LOW_THRESHOLD
                  ? 'bg-red-50 text-red-700'
                  : 'bg-green-50 text-green-700'
            }`}
          >
            {pct === null ? '—' : `${pct}%`}
            <span className="sr-only"> average</span>
          </span>
          <span
            className={`whitespace-nowrap text-[13px] sm:text-sm ${row.lowAttendance ? 'font-bold text-red-700' : 'text-ink'}`}
            title={`Students below ${ATTENDANCE_LOW_THRESHOLD}%`}
          >
            {row.lowAttendance}
            <span className="sr-only sm:not-sr-only sm:text-ink-muted">
              {' '}
              below {ATTENDANCE_LOW_THRESHOLD}%
            </span>
          </span>
        </span>
        <span className="shrink-0 rounded-lg border border-gray-300 bg-white px-2 py-1 text-[12.5px] font-medium text-brand-navy shadow-sm group-hover:border-brand-navy/40 sm:px-4 sm:py-1.5 sm:text-sm">
          Register
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink sm:h-5 sm:w-5" aria-hidden="true" />
      </Link>
    </li>
  );
}
