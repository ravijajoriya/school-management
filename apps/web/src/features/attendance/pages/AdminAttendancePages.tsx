import { ATTENDANCE_LOW_THRESHOLD, type MonthlyReportRow } from '@school/shared';
import {
  CalendarDays,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Filter,
  Search,
  TrendingUp,
  UserRoundX,
  GraduationCap,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Card, EmptyState, Field, Input, PageSpinner, Select } from '@/components/ui';
import { HeroCard } from '@/components/common/HeroCard';
import { YearPicker } from '@/features/admin/components/YearPicker';
import { useSectionOptions, useYearSelection } from '@/features/admin/people-api';
import { errorMessages } from '@/lib/api-client';
import { todayIso } from '@/lib/format';
import { useDailyReport, useMonthlyReport } from '../attendance-api';
import { AttendanceSheetPanel } from '../components/AttendanceSheetPanel';
import { RegisterActions, RegisterPanel } from '../components/AttendanceReports';
import { DailyClassRow, SummaryTile } from '../components/DailyReportParts';
import { MonthlyClassRow, MonthStatTile } from '../components/MonthlyReportParts';

/** Reads/writes query-string filters so report rows can link straight to a sheet or register. */
function useParam(key: string, fallback = '') {
  const [params, setParams] = useSearchParams();
  const value = params.get(key) ?? fallback;
  const set = (v: string) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (v) next.set(key, v);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  return [value, set] as const;
}

function SectionSelect({
  yearId,
  value,
  onChange,
  className = 'max-w-[220px]',
}: {
  yearId: string;
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  const sections = useSectionOptions(yearId);
  return (
    <Select
      id="att-section"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value="">Select class & section</option>
      {sections.options.map((s) => (
        <option key={s.id} value={s.id}>
          {s.label}
        </option>
      ))}
    </Select>
  );
}

// --- Mark / correct --------------------------------------------------------------------------

export function MarkAttendancePage() {
  const { years, yearId, setYearId, year } = useYearSelection();
  const [sectionId, setSectionId] = useParam('sectionId');
  const [date, setDate] = useParam('date', todayIso());
  const today = todayIso();
  const max = year && year.endDate < today ? year.endDate : today;
  return (
    <div className="mx-auto max-w-3xl">
      <AttendanceTitle title="Mark & Correct Attendance">
        Class teachers mark their own class each day. Here the office can mark any class, or correct
        a past day with a reason.
      </AttendanceTitle>
      <Card className="mb-3 grid grid-cols-2 gap-3 p-3 sm:mb-4 sm:grid-cols-3 sm:p-4">
        <div className="col-span-2 sm:col-span-1">
          <Field label="Academic year" htmlFor="att-year">
            <YearPicker
              id="att-year"
              yearId={yearId}
              onChange={(id) => {
                setYearId(id);
                setSectionId('');
              }}
              years={years.data}
              className="w-full"
            />
          </Field>
        </div>
        <Field label="Class & section" htmlFor="att-section">
          <SectionSelect
            yearId={yearId}
            value={sectionId}
            onChange={setSectionId}
            className="w-full"
          />
        </Field>
        <Field label="Date" htmlFor="att-date">
          <Input
            id="att-date"
            type="date"
            value={date}
            min={year?.startDate}
            max={max}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
      </Card>
      {!sectionId ? (
        <Card>
          <EmptyState
            title="Choose a class and a date"
            description="The sheet for that day appears here."
          />
        </Card>
      ) : (
        <AttendanceSheetPanel sectionId={sectionId} date={date} />
      )}
    </div>
  );
}

// --- Daily report ----------------------------------------------------------------------------

export function DailyAttendancePage() {
  const [date, setDate] = useParam('date', todayIso());
  const [q, setQ] = useState('');
  const report = useDailyReport(date);
  const r = report.data;
  const needle = q.trim().toLowerCase();
  const rows = (r?.rows ?? []).filter(
    (row) =>
      !needle ||
      `${row.className} – ${row.sectionName} ${row.className} ${row.sectionName} ${row.classTeacher ?? ''}`
        .toLowerCase()
        .includes(needle),
  );
  return (
    <div className="mx-auto max-w-4xl">
      <AttendanceTitle title="Daily attendance">
        Every class for one day: who was present, absent or late, and which classes are not marked
        yet.
      </AttendanceTitle>
      <label className="relative mb-3 flex w-full max-w-[15rem] items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-gold/40 sm:mb-4">
        <span className="sr-only">Date</span>
        <CalendarDays className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
        <input
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          className="block w-full min-w-0 border-0 bg-transparent p-0 text-base text-ink focus:outline-none focus:ring-0 sm:text-sm [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
        <ChevronDown className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </label>
      {report.isLoading ? (
        <PageSpinner />
      ) : report.isError || !r ? (
        <Alert>{errorMessages(report.error)[0]}</Alert>
      ) : !r.academicYear ? (
        <Card>
          <EmptyState icon={CalendarDays} title="No academic year covers this date" />
        </Card>
      ) : (
        <>
          <section
            aria-labelledby="daily-summary"
            className="mb-3 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50 sm:mb-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="daily-summary"
                className="whitespace-nowrap text-[15px] font-bold text-brand-navy sm:text-lg"
              >
                Attendance Summary
              </h2>
              {r.sectionsNotMarked ? (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2 py-1 text-[11.5px] sm:gap-1.5 sm:px-2.5 font-medium text-amber-800 sm:text-sm">
                  <CircleAlert className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  {r.sectionsNotMarked} {r.sectionsNotMarked === 1 ? 'class' : 'classes'} not marked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-green-50 px-2 py-1 text-[11.5px] sm:gap-1.5 sm:px-2.5 font-medium text-green-800 sm:text-sm">
                  <CircleCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />{' '}
                  All classes marked
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              <SummaryTile icon={Users} label="Classes" value={r.rows.length} tone="blue" />
              <SummaryTile
                icon={CircleCheck}
                label="Present"
                value={r.totals.present}
                tone="green"
              />
              <SummaryTile icon={CircleX} label="Absent" value={r.totals.absent} tone="red" />
              <SummaryTile icon={Clock} label="Late" value={r.totals.late} tone="violet" />
            </div>
          </section>
          <Card className="p-2.5 sm:p-4">
            <div className="relative mb-2.5 sm:mb-3">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search class or teacher"
                aria-label="Search class or teacher"
                className="!pl-10"
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState
                icon={Users}
                title={r.rows.length ? 'No class matches your search' : 'No classes this year'}
              />
            ) : (
              <ul className="space-y-2" aria-label="Classes">
                {rows.map((row) => (
                  <DailyClassRow key={row.sectionId} row={row} date={date} />
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

/** Page title: icon tile, title with the gold underline, and a description. */
function AttendanceTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-3 sm:mb-5">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy ring-1 ring-blue-100 sm:h-12 sm:w-12">
          <CalendarDays className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
            {title}
          </h1>
          <span
            className="mt-1.5 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
            aria-hidden="true"
          />
        </div>
      </div>
      <p className="mt-2.5 text-[13px] leading-snug text-ink-muted sm:text-base">{children}</p>
    </div>
  );
}

// --- Monthly report & register ---------------------------------------------------------------

export function MonthlyAttendancePage() {
  const [month, setMonth] = useParam('month', todayIso().slice(0, 7));
  const [q, setQ] = useState('');
  const report = useMonthlyReport(month);
  const r = report.data;
  const all = r?.rows ?? [];
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (row) =>
      !needle ||
      `${row.className} – ${row.sectionName} ${row.className} ${row.sectionName}`
        .toLowerCase()
        .includes(needle),
  );
  const overall = overallAverage(all);
  const below = all.reduce((n, row) => n + row.lowAttendance, 0);
  return (
    <div className="mx-auto max-w-4xl">
      <AttendanceTitle title="Monthly attendance">
        Average attendance per class for the month, and how many students are below{' '}
        {ATTENDANCE_LOW_THRESHOLD}%.
      </AttendanceTitle>
      <label className="relative mb-3 flex w-full max-w-[17rem] items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-gold/40 sm:mb-4">
        <span className="sr-only">Month</span>
        <CalendarDays className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
        <input
          type="month"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          className="block w-full min-w-0 border-0 bg-transparent p-0 text-base text-ink focus:outline-none focus:ring-0 sm:text-sm [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
        <ChevronDown className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </label>
      {report.isLoading ? (
        <PageSpinner />
      ) : report.isError || !r ? (
        <Alert>{errorMessages(report.error)[0]}</Alert>
      ) : !r.academicYear ? (
        <Card>
          <EmptyState icon={CalendarDays} title="No academic year covers this month" />
        </Card>
      ) : (
        <>
          <section
            aria-label="Month summary"
            className="mb-3 grid grid-cols-3 gap-2 rounded-xl border border-gray-200/80 bg-white p-2.5 shadow-sm shadow-gray-200/50 sm:mb-4 sm:gap-3 sm:p-4"
          >
            <MonthStatTile icon={Users} label="Total classes" value={all.length} tone="blue" />
            <MonthStatTile
              icon={TrendingUp}
              label="Overall average"
              value={overall === null ? '—' : `${overall}%`}
              tone="green"
            />
            <MonthStatTile
              icon={UserRoundX}
              label={`Below ${ATTENDANCE_LOW_THRESHOLD}%`}
              value={below}
              tone="red"
            />
          </section>
          <div className="relative mb-2.5 sm:mb-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search class"
              aria-label="Search class"
              className="!pl-10"
            />
          </div>
          {rows.length === 0 ? (
            <Card>
              <EmptyState
                icon={Users}
                title={all.length ? 'No class matches your search' : 'No classes this year'}
              />
            </Card>
          ) : (
            <ul className="space-y-2" aria-label="Classes">
              {rows.map((row) => (
                <MonthlyClassRow key={row.sectionId} row={row} month={month} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

/** Average of the class averages, weighted by students (classes with no attendance are skipped). */
function overallAverage(rows: MonthlyReportRow[]): number | null {
  let weight = 0;
  let sum = 0;
  for (const row of rows) {
    if (row.averagePercentage === null || row.students === 0) continue;
    weight += row.students;
    sum += row.averagePercentage * row.students;
  }
  return weight ? Math.round((sum / weight) * 10) / 10 : null;
}

export function AttendanceRegisterPage() {
  const { years, yearId, setYearId } = useYearSelection();
  const [sectionId, setSectionId] = useParam('sectionId');
  const [month, setMonth] = useParam('month', todayIso().slice(0, 7));
  const [filtersOpen, setFiltersOpen] = useState(true);
  return (
    <div className="mx-auto max-w-6xl">
      <HeroCard
        title="Class attendance register"
        description={<>One class, one month: every student&rsquo;s day-by-day attendance.</>}
        illustration={<CalendarIllustration />}
      />
      {sectionId && <RegisterActions sectionId={sectionId} month={month} />}
      <Card className="mb-3 sm:mb-5 print:hidden">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="register-details"
          className="flex w-full items-center gap-3 px-4 py-3 text-left sm:px-5 sm:py-4"
        >
          <Filter
            className="h-[18px] w-[18px] shrink-0 text-ink sm:h-5 sm:w-5"
            aria-hidden="true"
          />
          <span className="flex-1 text-[15px] font-semibold text-brand-navy sm:text-base">
            Select details
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        <div
          id="register-details"
          hidden={!filtersOpen}
          className="grid gap-2.5 px-4 pb-3.5 sm:grid-cols-3 sm:gap-4 sm:px-5 sm:pb-5 [&_input]:py-1.5 [&_select]:py-1.5 sm:[&_input]:py-2 sm:[&_select]:py-2"
        >
          <IconField icon={GraduationCap} label="Academic year" htmlFor="reg-year">
            <YearPicker
              id="reg-year"
              yearId={yearId}
              onChange={setYearId}
              years={years.data}
              className="w-full"
            />
          </IconField>
          <IconField icon={Users} label="Class & section" htmlFor="att-section">
            <SectionSelect
              yearId={yearId}
              value={sectionId}
              onChange={setSectionId}
              className="w-full"
            />
          </IconField>
          <IconField icon={CalendarDays} label="Month" htmlFor="reg-month">
            <Input
              id="reg-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </IconField>
        </div>
      </Card>
      {sectionId ? (
        <RegisterPanel
          sectionId={sectionId}
          month={month}
          studentHref={(id) => `/admin/students/${id}`}
        />
      ) : (
        <Card>
          <EmptyState
            icon={Users}
            title="Choose a class"
            description="Pick the class & section and month to see every student's attendance."
          />
        </Card>
      )}
    </div>
  );
}

/**
 * A filter field with an icon to its left (register filters). Larger screens show the label above
 * the field; on phones the icon and the chosen value say what it is, and the label is kept for
 * screen readers only.
 */
function IconField({
  icon: Icon,
  label,
  htmlFor,
  children,
}: {
  icon: LucideIcon;
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 sm:items-end">
      <Icon className="h-5 w-5 shrink-0 text-ink sm:mb-2.5 sm:h-6 sm:w-6" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <label
          htmlFor={htmlFor}
          className="sr-only sm:not-sr-only sm:mb-1 sm:block sm:text-sm sm:font-medium sm:text-ink"
        >
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}

function CalendarIllustration() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="reg-cal-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="reg-cal-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#1e3a8a" floodOpacity="0.22" />
        </filter>
      </defs>
      <g filter="url(#reg-cal-shadow)">
        <rect x="12" y="20" width="96" height="88" rx="16" fill="#fff" />
        <path d="M12 36a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v8H12z" fill="url(#reg-cal-top)" />
      </g>
      <rect x="34" y="10" width="9" height="22" rx="4.5" fill="#1e40af" />
      <rect x="77" y="10" width="9" height="22" rx="4.5" fill="#1e40af" />
      {[
        [28, 54, true],
        [66, 54, true],
        [28, 80, false],
        [66, 80, true],
      ].map(([x, y, done]) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x as number}
            y={y as number}
            width="24"
            height="20"
            rx="5"
            fill={done ? '#e0eaff' : '#e5e7eb'}
          />
          {done && (
            <path
              d={`M${(x as number) + 6} ${(y as number) + 10.5} l4.5 4.5 l8 -9`}
              fill="none"
              stroke="#2563eb"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      ))}
    </svg>
  );
}
