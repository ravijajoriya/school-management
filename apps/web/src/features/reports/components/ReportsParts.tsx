import type {
  AcademicYearItem,
  ReportExportKey,
  StrengthReport,
  StrengthRow,
} from '@school/shared';
import { CalendarDays, ChartNoAxesColumn, Info, UsersRound, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { EmptyState, PageSpinner } from '@/components/ui';
import { IconSelect } from '@/components/common/ListParts';
import { ExportButtons } from './ExportButtons';
import { REPORT_CARD, REPORT_TONES } from './reports-look';

/*
 * Reports & Exports palette (from the design brief): navy text #142447, secondary #53617A,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, light blue #EAF1FF, border #E4E7F2.
 */

const TEXT = 'text-[#142447]';
const MUTED = 'text-[#53617A]';
/** Inputs: 44px tall, the design's border, purple focus. */
const FIELD =
  '!h-11 !rounded-xl !border-[#E4E7F2] !text-[#142447] focus:!border-[#9254E8] focus:!ring-[#9254E8]/30';

// --- Hero ---------------------------------------------------------------------------------------

/** Lavender banner: chart tile, title, illustration; the description runs full width below. */
export function ReportsHero({ description }: { description: string }) {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:items-start sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <ChartNoAxesColumn className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Reports &amp; Exports
          </h1>
          <p className={`mt-1.5 hidden text-[15px] leading-relaxed sm:block sm:max-w-2xl ${MUTED}`}>
            {description}
          </p>
        </div>
        <ReportIllustration />
      </div>
      <p className={`relative mt-2.5 text-[13.5px] leading-relaxed sm:hidden ${MUTED}`}>
        {description}
      </p>
    </div>
  );
}

function ReportIllustration() {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-20 sm:h-24 sm:w-28"
    >
      <path d="M14 82c-6-16-2-32 12-40-1 14-4 28-12 40z" fill="#C4B5FD" />
      <path d="M18 88c4-14 12-22 24-25-6 11-14 19-24 25z" fill="#A78BFA" />
      <rect
        x="30"
        y="20"
        width="62"
        height="70"
        rx="8"
        fill="#7C3AED"
        transform="rotate(8 61 55)"
      />
      <rect x="28" y="14" width="62" height="70" rx="8" fill="#ffffff" stroke="#DDD6FE" />
      <g stroke="#C4B5FD" strokeWidth="4" strokeLinecap="round">
        <path d="M38 28h40" />
        <path d="M38 37h30" />
      </g>
      <g fill="#8B5CF6">
        <rect x="40" y="58" width="8" height="16" rx="2" />
        <rect x="52" y="50" width="8" height="24" rx="2" />
        <rect x="64" y="44" width="8" height="30" rx="2" />
      </g>
      <circle cx="92" cy="76" r="15" fill="#7138D4" stroke="#ffffff" strokeWidth="3" />
      <path
        d="M92 68v12m-5-5l5 5 5-5"
        stroke="#ffffff"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --- Academic year ------------------------------------------------------------------------------

/** Full-width academic-year picker; the active year is marked "(current)". */
export function AcademicYearSelect({
  yearId,
  onChange,
  years,
}: {
  yearId: string;
  onChange: (id: string) => void;
  years: AcademicYearItem[] | undefined;
}) {
  return (
    <IconSelect
      icon={CalendarDays}
      value={yearId}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Academic year"
      className={`mb-3 sm:mb-4 sm:max-w-sm [&>span]:!left-3.5 [&>span]:text-[#7138D4] [&>span_svg]:!h-5 [&>span_svg]:!w-5 [&_select]:!h-12 [&_select]:!rounded-2xl [&_select]:!border-[#E4E7F2] [&_select]:!pl-11 [&_select]:!text-[16px] [&_select]:!font-medium [&_select]:!text-[#142447] [&_select]:shadow-[0_6px_20px_-12px_rgba(113,56,212,0.25)] [&_select]:focus:!border-[#9254E8] [&_select]:focus:!ring-[#9254E8]/30`}
    >
      {years?.map((y) => (
        <option key={y.id} value={y.id}>
          {y.name}
          {y.isActive ? ' (current)' : y.status === 'DRAFT' ? ' (upcoming)' : ''}
        </option>
      ))}
    </IconSelect>
  );
}

// --- Class strength -----------------------------------------------------------------------------

/** Sum of the section capacities that are set (null when none are). */
const totalCapacity = (rows: StrengthRow[]) =>
  rows.some((r) => r.capacity != null) ? rows.reduce((sum, r) => sum + (r.capacity ?? 0), 0) : null;

const dash = (n: number | null) => (n == null ? '—' : n);

function Metric({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={`rounded-xl px-2 py-1.5 text-center ${strong ? 'bg-[#EAF1FF]' : 'bg-[#F5F6FF]'}`}
    >
      <dt className={`text-[11.5px] leading-tight ${MUTED}`}>{label}</dt>
      <dd className={`text-[16px] font-bold tabular-nums leading-snug ${TEXT}`}>{value}</dd>
    </div>
  );
}

/** One section on a phone: name, class teacher and every figure as small blocks. */
function StrengthCard({ row: r }: { row: StrengthRow }) {
  return (
    <li className="rounded-2xl border border-[#E4E7F2] bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-[16px] font-bold leading-tight ${TEXT}`}>
            {r.className} – {r.sectionName}
          </p>
          <p className={`mt-0.5 truncate text-[12.5px] ${MUTED}`}>
            Class teacher: {r.classTeacher ?? '—'}
          </p>
        </div>
      </div>
      <dl className="mt-2.5 grid grid-cols-4 gap-1.5">
        <Metric label="Total" value={r.total} strong />
        <Metric label="Capacity" value={dash(r.capacity)} />
        <Metric label="Joined" value={r.newAdmissions} />
        <Metric label="Left" value={r.left} />
        <Metric label="Transport" value={r.transport} />
        <Metric label="Boys" value={r.boys} />
        <Metric label="Girls" value={r.girls} />
        <Metric label="Other" value={r.other} />
      </dl>
    </li>
  );
}

const Th = ({ children, right }: { children?: ReactNode; right?: boolean }) => (
  <th
    className={`px-3 py-2.5 text-[13.5px] font-semibold first:rounded-l-xl first:pl-4 last:rounded-r-xl last:pr-4 ${right ? 'text-right' : 'text-left'}`}
  >
    {children}
  </th>
);
const Td = ({ children, right }: { children?: ReactNode; right?: boolean }) => (
  <td
    className={`px-3 py-2.5 first:rounded-l-xl first:pl-4 last:rounded-r-xl last:pr-4 ${right ? 'text-right tabular-nums' : ''}`}
  >
    {children}
  </td>
);

/**
 * Class strength for the selected year with its downloads: cards on phones, the full table on
 * wider screens, and the totals highlighted.
 */
export function ClassStrengthReport({
  report: s,
  loading,
  yearId,
}: {
  report: StrengthReport | undefined;
  loading: boolean;
  yearId: string;
}) {
  const capacity = s ? totalCapacity(s.rows) : null;
  return (
    <section className={`mb-3 p-3.5 sm:mb-4 sm:p-5 ${REPORT_CARD}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FF] text-[#7138D4]">
          <UsersRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className={`min-w-0 flex-1 text-[17px] font-bold leading-tight sm:text-lg ${TEXT}`}>
          Class strength {s?.academicYear ? `– ${s.academicYear.name}` : ''}
        </h2>
        <ExportButtons
          tone="violet"
          report="strength"
          params={{ academicYearId: yearId }}
          className="grid w-full grid-cols-2 gap-2 min-[440px]:flex min-[440px]:w-auto"
        />
      </div>
      {loading ? (
        <PageSpinner />
      ) : !s?.rows.length ? (
        <EmptyState title="No sections in this year" />
      ) : (
        <>
          <ul className="mt-3 space-y-2.5 md:hidden" aria-label="Class strength by section">
            {s.rows.map((r) => (
              <StrengthCard key={r.sectionId} row={r} />
            ))}
          </ul>
          <div className="mt-3 hidden overflow-x-auto md:block">
            <table className={`min-w-full border-separate border-spacing-0 text-sm ${TEXT}`}>
              <thead className="bg-[#F1E8FF]/70">
                <tr>
                  <Th>Class</Th>
                  <Th>Class teacher</Th>
                  <Th right>Boys</Th>
                  <Th right>Girls</Th>
                  <Th right>Other</Th>
                  <Th right>Total</Th>
                  <Th right>Capacity</Th>
                  <Th right>Joined</Th>
                  <Th right>Left</Th>
                  <Th right>Transport</Th>
                </tr>
              </thead>
              <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-[#EEF0F7]">
                {s.rows.map((r) => (
                  <tr key={r.sectionId}>
                    <Td>
                      {r.className} – {r.sectionName}
                    </Td>
                    <Td>
                      <span className={MUTED}>{r.classTeacher ?? '—'}</span>
                    </Td>
                    <Td right>{r.boys}</Td>
                    <Td right>{r.girls}</Td>
                    <Td right>{r.other}</Td>
                    <Td right>
                      <strong className="inline-block min-w-9 rounded-full bg-[#EAF1FF] px-2.5 py-0.5 text-center">
                        {r.total}
                      </strong>
                    </Td>
                    <Td right>{dash(r.capacity)}</Td>
                    <Td right>{r.newAdmissions}</Td>
                    <Td right>{r.left}</Td>
                    <Td right>{r.transport}</Td>
                  </tr>
                ))}
                <tr className="bg-[#F1E8FF] font-bold">
                  <Td>Total</Td>
                  <Td />
                  <Td right>{s.totals.boys}</Td>
                  <Td right>{s.totals.girls}</Td>
                  <Td right>{s.totals.other}</Td>
                  <Td right>{s.totals.total}</Td>
                  <Td right>{dash(capacity)}</Td>
                  <Td right>{s.totals.newAdmissions}</Td>
                  <Td right>{s.totals.left}</Td>
                  <Td right>{s.totals.transport}</Td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-2.5 rounded-2xl bg-[#F1E8FF] p-3 md:hidden">
            <p className={`text-[15px] font-bold ${TEXT}`}>Totals</p>
            <dl className="mt-2 grid grid-cols-4 gap-1.5 [&>div]:!bg-white/70">
              <Metric label="Students" value={s.totals.total} strong />
              <Metric label="Capacity" value={dash(capacity)} />
              <Metric label="Joined" value={s.totals.newAdmissions} />
              <Metric label="Left" value={s.totals.left} />
              <Metric label="Transport" value={s.totals.transport} />
              <Metric label="Boys" value={s.totals.boys} />
              <Metric label="Girls" value={s.totals.girls} />
              <Metric label="Other" value={s.totals.other} />
            </dl>
          </div>
        </>
      )}
    </section>
  );
}

// --- Downloads ----------------------------------------------------------------------------------

/** A date or month input with a calendar icon; tapping anywhere opens the picker. */
export function DateInput({
  id,
  label,
  type = 'date',
  value,
  onChange,
}: {
  id: string;
  label: string;
  type?: 'date' | 'month';
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`mb-1 block text-[13.5px] font-medium ${TEXT}`}>
        {label}
      </label>
      <div className="relative">
        <CalendarDays
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7138D4]"
          aria-hidden="true"
        />
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`block w-full min-w-0 rounded-xl border bg-white pl-10 pr-3 text-base focus:outline-none focus:ring-2 sm:text-sm [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 ${FIELD}`}
        />
      </div>
    </div>
  );
}

/** One downloadable report: icon, name, description, optional input, CSV and Excel. */
export function ReportDownloadCard({
  report,
  title,
  note,
  icon: Icon,
  tone,
  params,
  inputs,
}: {
  report: ReportExportKey;
  title: string;
  note?: string;
  icon: LucideIcon;
  tone: keyof typeof REPORT_TONES;
  params?: Record<string, string | undefined>;
  inputs?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-[#E4E7F2] bg-white p-3 transition-shadow hover:shadow-[0_6px_18px_-10px_rgba(113,56,212,0.25)] sm:p-3.5">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${REPORT_TONES[tone]}`}
        >
          <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={`text-[16px] font-bold leading-tight ${TEXT}`}>{title}</h3>
          {note && <p className={`mt-0.5 text-[13.5px] leading-snug ${MUTED}`}>{note}</p>}
        </div>
      </div>
      {inputs}
      <ExportButtons
        tone="violet"
        report={report}
        params={params}
        className="mt-auto grid grid-cols-2 gap-2"
      />
    </li>
  );
}

/** Light blue note with an info icon. */
export function ReportsInfoCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#DCE6FB] bg-[#EAF1FF]/70 p-3.5">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#2459D6]" aria-hidden="true" />
      <p className={`text-[13.5px] leading-relaxed ${MUTED}`}>{children}</p>
    </div>
  );
}
