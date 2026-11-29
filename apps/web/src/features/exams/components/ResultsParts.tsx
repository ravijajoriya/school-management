import type { ExaminationItem, ResultStatus, SectionResults } from '@school/shared';
import {
  ArrowRight,
  CalendarDays,
  ChartColumn,
  ChartNoAxesColumn,
  CircleCheck,
  CircleX,
  GraduationCap,
  Layers,
  Percent,
  Sheet,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { SectionCard } from '@/components/common/SectionCard';
import { formatDate } from '@/lib/format';
import { ExamStatusPill } from './ExamListParts';

const RESULT_PILL: Record<ResultStatus, [string, string]> = {
  PASS: ['bg-green-100 text-green-700', 'Pass'],
  FAIL: ['bg-red-100 text-red-700', 'Fail'],
  INCOMPLETE: ['bg-amber-100 text-amber-800', 'Incomplete'],
};

export function ResultPill({ result }: { result: ResultStatus }) {
  const [cls, label] = RESULT_PILL[result];
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      {label}
    </span>
  );
}

const pct = (n: number | null) => (n === null ? '—' : `${n}%`);

/* ------------------------------------------------------------------ hero */

export function ResultsHero({
  results: r,
  exam,
}: {
  results: SectionResults;
  exam: ExaminationItem | undefined;
}) {
  const dates = exam?.startDate
    ? `${formatDate(exam.startDate)}${exam.endDate && exam.endDate !== exam.startDate ? ` – ${formatDate(exam.endDate)}` : ''}`
    : null;
  return (
    <div className="relative mb-3 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-navy via-brand-navy-light to-brand-navy-dark p-3.5 text-white shadow-lg shadow-brand-navy/20 sm:mb-4 sm:p-5">
      <span
        className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl"
        aria-hidden="true"
      />
      <Trophy
        className="pointer-events-none absolute bottom-2 right-2.5 h-9 w-9 fill-amber-400/90 text-amber-500 sm:bottom-3 sm:right-5 sm:h-16 sm:w-16"
        aria-hidden="true"
      />
      <div className="relative flex items-start gap-3 sm:gap-4">
        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 min-[400px]:flex sm:h-16 sm:w-16">
          <span className="rounded-md border-2 border-brand-gold px-1.5 py-0.5 text-sm font-extrabold text-brand-gold sm:text-base">
            A+
          </span>
        </span>
        <span
          className="hidden w-px self-stretch bg-white/15 min-[400px]:block"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h1 className="min-w-0 flex-1 text-base font-bold leading-snug sm:text-2xl">
              Results · {r.exam.name} ·{' '}
              <span className="whitespace-nowrap">
                {r.section.className} – {r.section.sectionName}
              </span>
            </h1>
            <span className="shrink-0 rounded-full bg-white p-0.5">
              <ExamStatusPill status={r.exam.status} />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pr-9 text-[12.5px] text-white/85 sm:pr-16 sm:text-sm">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <GraduationCap className="h-4 w-4" aria-hidden="true" /> {r.section.academicYear}
            </span>
            {dates && (
              <>
                <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" /> {dates}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 pr-14 text-[12.5px] text-white/85 sm:text-sm">
            <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
            {r.gradingScale ? r.gradingScale.name : 'No grading scale yet'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ counts */

function StatTile({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: LucideIcon;
  tone: [string, string];
  value: string;
  label: string;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center rounded-xl px-1 py-2 text-center sm:py-3 ${tone[0]}`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-white/70 sm:h-9 sm:w-9 ${tone[1]}`}
      >
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </span>
      <p className="mt-1 text-[15px] font-bold leading-tight text-brand-navy sm:text-2xl">
        {value}
      </p>
      <p className="w-full text-[10px] leading-tight text-ink sm:text-sm">{label}</p>
    </div>
  );
}

export function ResultStats({ overall: o }: { overall: SectionResults['overall'] }) {
  return (
    <div className="mb-3 grid grid-cols-5 gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200/80 sm:mb-4 sm:gap-3 sm:p-3">
      <StatTile
        icon={Users}
        tone={['bg-blue-50', 'text-blue-600']}
        value={String(o.students)}
        label="Students"
      />
      <StatTile
        icon={CircleCheck}
        tone={['bg-green-50', 'text-green-600']}
        value={String(o.passed)}
        label="Passed"
      />
      <StatTile
        icon={CircleX}
        tone={['bg-red-50', 'text-red-600']}
        value={String(o.failed)}
        label="Failed"
      />
      <StatTile
        icon={Percent}
        tone={['bg-violet-50', 'text-violet-600']}
        value={pct(o.passPercent)}
        label="Pass %"
      />
      <StatTile
        icon={ChartNoAxesColumn}
        tone={['bg-amber-50', 'text-amber-600']}
        value={pct(o.average)}
        label="Class average"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ subject performance */

/** Subject, appeared, average %, pass % — or the full table with highest / lowest / grades. */
export function SubjectPerformanceCard({
  subjects,
  full = false,
}: {
  subjects: SectionResults['subjects'];
  full?: boolean;
}) {
  return (
    <SectionCard icon={ChartColumn} title="Subject performance" className="h-fit">
      <div className="-mx-1 overflow-hidden rounded-lg ring-1 ring-gray-100">
        <table className="w-full text-[12.5px] sm:text-sm" data-fit={full ? undefined : true}>
          <thead className="bg-surface text-left text-[10.5px] uppercase tracking-wide text-ink-muted sm:text-xs">
            <tr>
              <th className="px-2.5 py-2 font-semibold">Subject</th>
              <th className="px-2 py-2 text-center font-semibold">Appeared</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">
                <span className="sm:hidden">Avg %</span>
                <span className="hidden sm:inline">Average %</span>
              </th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">Pass %</th>
              {full && (
                <>
                  <th className="px-2 py-2 text-center font-semibold">Highest</th>
                  <th className="px-2 py-2 text-center font-semibold">Lowest</th>
                  <th className="px-2 py-2 font-semibold">Grades</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subjects.map((s) => (
              <tr key={s.classSubjectId}>
                <td className="px-2.5 py-2 font-medium text-ink">{s.subjectName}</td>
                <td className="px-2 py-2 text-center">{s.appeared}</td>
                <td className="px-2 py-2 text-center">{s.average ?? '—'}</td>
                <td className="px-2 py-2 text-center">{pct(s.passPercent)}</td>
                {full && (
                  <>
                    <td className="px-2 py-2 text-center">{s.highest ?? '—'}</td>
                    <td className="px-2 py-2 text-center">{s.lowest ?? '—'}</td>
                    <td className="px-2 py-2 text-xs text-ink-muted">
                      {Object.entries(s.gradeDistribution)
                        .map(([g, n]) => `${g}: ${n}`)
                        .join(' · ') || '—'}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ class rank */

const MEDAL = [
  'bg-amber-400 text-amber-950',
  'bg-slate-300 text-slate-800',
  'bg-orange-300 text-orange-950',
];

/** Top 3 by rank (ties share a rank), with a link to the full marks sheet. */
export function ClassRankCard({
  students,
  onViewAll,
}: {
  students: SectionResults['students'];
  onViewAll: () => void;
}) {
  const top = students
    .filter((s) => s.rank !== null)
    .sort((a, b) => a.rank! - b.rank! || b.percentage - a.percentage)
    .slice(0, 3);
  return (
    <SectionCard icon={Trophy} title="Class rank (Top 3)" tone="amber" className="h-fit">
      {!top.length ? (
        <p className="text-sm text-ink-muted">
          No ranks yet — ranks are given to students who pass.
        </p>
      ) : (
        <ol className="divide-y divide-gray-100 rounded-lg ring-1 ring-gray-100">
          {top.map((s) => (
            <li key={s.enrolmentId} className="flex items-center gap-3 px-3 py-2.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${MEDAL[(s.rank ?? 1) - 1] ?? MEDAL[2]}`}
                aria-label={`Rank ${s.rank}`}
              >
                {s.rank}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink sm:text-sm">
                {s.fullName}
              </span>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11.5px] font-semibold text-green-700 sm:text-xs">
                {s.percentage}%
              </span>
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        onClick={onViewAll}
        className="mx-auto mt-3 flex items-center gap-1 text-[13px] font-semibold text-brand-navy hover:underline sm:text-sm"
      >
        View all ranks <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ marks sheet */

export function MarksSheetCard({
  examId,
  results: r,
}: {
  examId: string;
  results: SectionResults;
}) {
  return (
    <SectionCard icon={Sheet} title="Marks sheet">
      <div className="-mx-1 overflow-hidden rounded-lg ring-1 ring-gray-100">
        <table data-pin-second className="min-w-full text-[12.5px] sm:text-sm">
          <thead className="bg-surface text-left text-[10.5px] uppercase tracking-wide text-ink-muted sm:text-xs">
            <tr>
              <th className="px-2.5 py-2 font-semibold">Roll</th>
              <th className="px-2.5 py-2 font-semibold">Student</th>
              {r.subjects.map((s) => (
                <th key={s.classSubjectId} className="px-2.5 py-2 text-center font-semibold">
                  {s.subjectName}
                </th>
              ))}
              <th className="px-2.5 py-2 text-center font-semibold">Total</th>
              <th className="px-2.5 py-2 text-center font-semibold">%</th>
              <th className="px-2.5 py-2 font-semibold">Grade</th>
              <th className="px-2.5 py-2 font-semibold">Result</th>
              <th className="px-2.5 py-2 font-semibold">Rank</th>
              <th className="print:hidden" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {r.students.map((s) => (
              <tr key={s.enrolmentId} aria-label={s.fullName}>
                <td className="px-2.5 py-2 text-ink-muted">{s.rollNumber ?? ''}</td>
                <td className="whitespace-nowrap px-2.5 py-2 font-medium text-ink">{s.fullName}</td>
                {r.subjects.map((sub) => {
                  const x = s.subjects.find((y) => y.classSubjectId === sub.classSubjectId);
                  return (
                    <td
                      key={sub.classSubjectId}
                      className={`px-2.5 py-2 text-center ${x && !x.passed && !x.missing ? 'font-semibold text-red-700' : ''}`}
                    >
                      {!x ? (
                        <span className="text-ink-muted">—</span>
                      ) : x.missing ? (
                        <span className="text-amber-700">?</span>
                      ) : (
                        `${x.obtained}`
                      )}
                    </td>
                  );
                })}
                <td className="px-2.5 py-2 text-center">
                  {s.obtained}/{s.max}
                </td>
                <td className="px-2.5 py-2 text-center">{s.percentage}</td>
                <td className="px-2.5 py-2 font-semibold">{s.grade ?? '—'}</td>
                <td className="px-2.5 py-2">
                  <ResultPill result={s.result} />
                </td>
                <td className="px-2.5 py-2">{s.rank ?? '—'}</td>
                <td className="whitespace-nowrap px-2.5 py-2 text-right print:hidden">
                  <Link
                    to={`/admin/exams/${examId}/report-cards/${s.enrolmentId}`}
                    className="text-[12.5px] font-medium text-brand-navy hover:underline sm:text-sm"
                  >
                    Report card
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
