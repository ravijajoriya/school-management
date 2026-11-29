import { EXAM_TYPE_LABELS, type ExamProgressRow, type ExaminationItem } from '@school/shared';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarDays,
  ChartColumn,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Dumbbell,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Layers,
  Monitor,
  Music,
  Palette,
  Pencil,
  Sprout,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { SectionCard } from '@/components/common/SectionCard';
import { Button, EmptyState, PageSpinner } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { ExamStatusPill } from './ExamListParts';

/* ------------------------------------------------------------------ subject icons */

const SUBJECT_LOOKS: [RegExp, LucideIcon, string][] = [
  [/math/i, Calculator, 'bg-amber-50 text-amber-600'],
  [/environment|evs|biology|botany/i, Sprout, 'bg-green-50 text-green-600'],
  [/science|physics|chemistry/i, FlaskConical, 'bg-teal-50 text-teal-600'],
  [/computer|informatics|it\b/i, Monitor, 'bg-sky-50 text-sky-600'],
  [/social|history|geography|civics|economics/i, Globe, 'bg-orange-50 text-orange-600'],
  [/art|drawing|craft/i, Palette, 'bg-pink-50 text-pink-600'],
  [/music/i, Music, 'bg-fuchsia-50 text-fuchsia-600'],
  [/physical|sport|games|yoga/i, Dumbbell, 'bg-red-50 text-red-600'],
  [/english/i, BookOpen, 'bg-violet-50 text-violet-600'],
];

/** Coloured icon tile for a subject (languages get a book). */
export function SubjectTile({ label, small }: { label: string; small?: boolean }) {
  const [, Icon, tone] = SUBJECT_LOOKS.find(([re]) => re.test(label)) ?? [
    null,
    BookOpen,
    'bg-blue-50 text-blue-600',
  ];
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg ${tone} ${
        small ? 'h-7 w-7' : 'h-8 w-8 sm:h-9 sm:w-9'
      }`}
    >
      <Icon
        className={small ? 'h-3.5 w-3.5' : 'h-4 w-4 sm:h-[18px] sm:w-[18px]'}
        aria-hidden="true"
      />
    </span>
  );
}

/* ------------------------------------------------------------------ hero */

const fullDates = (e: ExaminationItem) =>
  e.startDate
    ? `${formatDate(e.startDate)}${e.endDate && e.endDate !== e.startDate ? ` – ${formatDate(e.endDate)}` : ''}`
    : 'Dates not set';

/** Navy header: exam · class, dates, year, grading scale and status. */
export function ExamHero({ exam: e }: { exam: ExaminationItem }) {
  return (
    <div className="relative mb-3 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-navy via-brand-navy-light to-brand-navy-dark p-3.5 text-white shadow-lg shadow-brand-navy/20 sm:mb-4 sm:p-5">
      <span
        className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl"
        aria-hidden="true"
      />
      <CapIllustration />
      <div className="relative flex items-start gap-3 sm:gap-4">
        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10 min-[400px]:flex sm:h-16 sm:w-16">
          <ClipboardCheck className="h-7 w-7 text-brand-gold sm:h-8 sm:w-8" aria-hidden="true" />
        </span>
        <span
          className="hidden w-px self-stretch bg-white/15 min-[400px]:block"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h1
              className="min-w-0 flex-1 text-lg font-bold leading-tight sm:text-2xl"
              title={EXAM_TYPE_LABELS[e.examType]}
            >
              {e.name} · {e.class.name}
            </h1>
            <span className="shrink-0 rounded-full bg-white p-0.5">
              <ExamStatusPill status={e.status} />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-white/85 sm:text-sm">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CalendarDays className="h-4 w-4" aria-hidden="true" /> {fullDates(e)}
            </span>
            <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <GraduationCap className="h-4 w-4" aria-hidden="true" /> {e.academicYear.name}
            </span>
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 pr-16 text-[12.5px] text-white/85 sm:text-sm">
            <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
            {e.gradingScale ? `Grading: ${e.gradingScale.name}` : 'No grading scale yet'}
          </p>
        </div>
      </div>
    </div>
  );
}

function CapIllustration() {
  return (
    <svg
      viewBox="0 0 120 90"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-1 right-1 h-16 w-20 opacity-90 sm:h-20 sm:w-28"
    >
      <rect x="24" y="66" width="72" height="12" rx="3" fill="#6366f1" />
      <rect x="30" y="56" width="66" height="11" rx="3" fill="#818cf8" />
      <rect x="20" y="77" width="80" height="10" rx="3" fill="#4f46e5" />
      <path d="M62 14L22 30l40 16 40-16z" fill="#1d4ed8" />
      <path d="M42 38v12c0 5 9 9 20 9s20-4 20-9V38l-20 8z" fill="#1e3a8a" />
      <path d="M96 33v18" stroke="#f0a500" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="93" y="50" width="6" height="9" rx="2" fill="#f0a500" />
    </svg>
  );
}

/* ------------------------------------------------------------------ papers */

export function PapersCard({ exam: e, onEdit }: { exam: ExaminationItem; onEdit?: () => void }) {
  return (
    <SectionCard
      icon={FileText}
      title="Papers"
      tone="violet"
      actions={
        onEdit && (
          <Button size="sm" variant="secondary" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit papers
          </Button>
        )
      }
    >
      {e.subjects.length === 0 ? (
        <EmptyState
          title="No papers yet"
          description="Add the subjects (and components such as Theory/Practical) with maximum marks."
        />
      ) : (
        <div className="-mx-1 overflow-hidden rounded-lg ring-1 ring-gray-100">
          <table className="w-full text-[12px] sm:text-sm" data-fit>
            <thead className="bg-surface text-left text-[10.5px] uppercase tracking-wide text-ink-muted sm:text-xs">
              <tr>
                <th className="px-2 py-2 font-semibold sm:px-4">Paper</th>
                <th className="px-1.5 py-2 font-semibold sm:px-4">Date</th>
                <th className="whitespace-nowrap px-1.5 py-2 text-center font-semibold sm:px-4">
                  Max<span className="hidden sm:inline"> marks</span>
                </th>
                <th className="whitespace-nowrap px-1.5 py-2 text-center font-semibold sm:px-4">
                  Pass<span className="hidden sm:inline"> marks</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {e.subjects.map((s) => (
                <tr key={s.id}>
                  <td className="px-2 py-2 sm:px-4">
                    <span className="flex items-center gap-2 sm:gap-3">
                      <SubjectTile label={s.label} />
                      <span className="min-w-0 font-medium text-ink">
                        {s.label}
                        {s.subjectType === 'OPTIONAL' && (
                          <span className="block text-[11px] font-normal text-ink-muted">
                            optional
                          </span>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 text-ink sm:px-4">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays
                        className="hidden h-4 w-4 text-ink-muted min-[400px]:block"
                        aria-hidden="true"
                      />
                      {s.examDate ? formatDate(s.examDate) : '—'}
                    </span>
                  </td>
                  <td className="px-1.5 py-2 text-center sm:px-4">{s.maxMarks}</td>
                  <td className="px-1.5 py-2 text-center sm:px-4">{s.passMarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ marks progress */

/** Donut showing the approved share. */
export function ProgressRing({ percent }: { percent: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#eef2f7" strokeWidth="9" />
        {percent > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#22c55e"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(c * percent) / 100} ${c}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold leading-none text-brand-navy sm:text-2xl">
          {percent}%
        </span>
        <span className="mt-0.5 text-[10.5px] text-ink-muted sm:text-xs">Approved</span>
      </div>
    </div>
  );
}

function CountTile({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: LucideIcon;
  tone: string;
  value: number;
  label: string;
}) {
  const [bg, fg] = tone.split(' ');
  return (
    <div className={`min-w-0 rounded-xl p-2 sm:p-3 ${bg}`}>
      <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${fg}`} aria-hidden="true" />
      <p className="mt-1 text-lg font-bold leading-tight text-brand-navy sm:text-2xl">{value}</p>
      <p className="truncate text-[10.5px] text-ink sm:text-sm">{label}</p>
    </div>
  );
}

const marksLink = (examId: string, r: ExamProgressRow) =>
  `/admin/exams/${examId}/marks?subject=${r.examSubjectId}&section=${r.sectionId}`;

function Num({ value, warn }: { value: number; warn?: boolean }) {
  return (
    <td
      className={`px-2 py-2 text-center sm:px-3 ${warn && value ? 'font-semibold text-amber-700' : ''}`}
    >
      {value}
    </td>
  );
}

/** Approved share, entry counts and one row per paper × section with a link to its marks. */
export function MarksProgressCard({
  examId,
  status,
  rows,
  loading,
}: {
  examId: string;
  status: ExaminationItem['status'];
  rows: ExamProgressRow[] | undefined;
  loading: boolean;
}): ReactNode {
  const list = rows ?? [];
  const sum = (k: keyof Pick<ExamProgressRow, 'students' | 'notEntered' | 'draft' | 'submitted'>) =>
    list.reduce((a, r) => a + r[k], 0);
  const total = sum('students');
  const approved = list.reduce((a, r) => a + r.approved + r.final, 0);
  const submitted = sum('submitted');
  const percent = total ? Math.round((approved / total) * 100) : 0;
  const next =
    list.find((r) => r.submitted) ?? list.find((r) => r.notEntered || r.draft) ?? list[0];
  return (
    <SectionCard
      icon={ChartColumn}
      title="Marks progress"
      actions={
        next && (
          <Link
            to={marksLink(examId, next)}
            className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100 hover:bg-blue-100 sm:text-sm"
          >
            {submitted
              ? 'Review marks'
              : status === 'MARKS_ENTRY'
                ? 'Open marks entry'
                : 'View marks'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )
      }
    >
      {loading ? (
        <PageSpinner />
      ) : !list.length ? (
        <p className="text-sm text-ink-muted">No papers or sections to enter marks for yet.</p>
      ) : (
        <>
          <div className="flex items-center gap-3 sm:gap-5">
            <ProgressRing percent={percent} />
            <span className="w-px self-stretch bg-gray-100" aria-hidden="true" />
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 min-[400px]:grid-cols-4 sm:gap-3">
              <CountTile
                icon={FileText}
                tone="bg-violet-50 text-violet-600"
                value={total}
                label="Total entries"
              />
              <CountTile
                icon={Clock}
                tone="bg-amber-50 text-amber-600"
                value={sum('notEntered')}
                label="Not entered"
              />
              <CountTile
                icon={Pencil}
                tone="bg-blue-50 text-blue-600"
                value={sum('draft')}
                label="Draft"
              />
              <CountTile
                icon={CircleCheck}
                tone="bg-green-50 text-green-600"
                value={approved}
                label="Approved"
              />
            </div>
          </div>
          {submitted > 0 && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-100 sm:text-sm">
              {submitted} entr{submitted === 1 ? 'y' : 'ies'} submitted by teachers — waiting for
              your approval.
            </p>
          )}
          <div className="-mx-1 mt-3 overflow-hidden rounded-lg ring-1 ring-gray-100 sm:mt-4">
            <table className="min-w-full text-[12.5px] sm:text-sm">
              <thead className="bg-surface text-left text-[10.5px] uppercase tracking-wide text-ink-muted sm:text-xs">
                <tr>
                  <th className="px-2.5 py-2 font-semibold sm:px-3">Paper</th>
                  <th className="px-2 py-2 font-semibold sm:px-3">Section</th>
                  <th className="px-2 py-2 text-center font-semibold sm:px-3">Not entered</th>
                  <th className="px-2 py-2 text-center font-semibold sm:px-3">Draft</th>
                  <th className="px-2 py-2 text-center font-semibold sm:px-3">Submitted</th>
                  <th className="px-2 py-2 text-center font-semibold sm:px-3">Approved</th>
                  <th className="px-2 py-2 text-center font-semibold sm:px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {list.map((r) => (
                  <tr
                    key={`${r.examSubjectId}-${r.sectionId}`}
                    aria-label={`${r.subjectLabel} ${r.sectionLabel}`}
                  >
                    <td className="px-2.5 py-2 sm:px-3">
                      <span className="flex items-center gap-2">
                        <SubjectTile label={r.subjectLabel} small />
                        <span className="min-w-0">
                          <span className="block font-medium text-ink">{r.subjectLabel}</span>
                          {r.teachers.length > 0 && (
                            <span className="block text-[11px] text-ink-muted">
                              {r.teachers.join(', ')}
                            </span>
                          )}
                        </span>
                      </span>
                    </td>
                    <td className="px-2 py-2 text-ink sm:px-3">{r.sectionLabel}</td>
                    <Num value={r.notEntered} warn />
                    <Num value={r.draft} />
                    <Num value={r.submitted} warn />
                    <Num value={r.approved + r.final} />
                    <td className="px-2 py-2 text-center sm:px-3">
                      <Link
                        to={marksLink(examId, r)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition-colors ${
                          r.submitted
                            ? 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100'
                            : 'bg-white text-brand-navy ring-blue-200 hover:bg-blue-50'
                        }`}
                      >
                        {r.submitted ? 'Review' : 'Open'}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
}
