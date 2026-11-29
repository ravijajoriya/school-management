import { EXAM_TYPE_LABELS, type ReportCard } from '@school/shared';
import {
  CalendarCheck,
  Check,
  ChartColumn,
  ClipboardList,
  Pencil,
  Percent,
  Star,
  Trophy,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { formatDate } from '@/lib/format';
import { SubjectTile } from './ExamDetailParts';

/** Grade pill: A green, B blue, C amber, anything lower red. */
export function GradePill({ grade, large }: { grade: string | null; large?: boolean }) {
  if (!grade) return <span className="text-ink-muted">—</span>;
  const tone = /^A/i.test(grade)
    ? 'bg-green-100 text-green-800 ring-green-200'
    : /^B/i.test(grade)
      ? 'bg-blue-100 text-blue-800 ring-blue-200'
      : /^C/i.test(grade)
        ? 'bg-amber-100 text-amber-800 ring-amber-200'
        : 'bg-red-100 text-red-700 ring-red-200';
  return (
    <span
      className={`inline-flex min-w-[2.25rem] justify-center rounded-full font-bold ring-1 ${tone} ${
        large
          ? 'px-2.5 py-1 text-sm sm:px-3 sm:text-base'
          : 'px-1.5 py-0.5 text-[12px] sm:px-2 sm:text-sm'
      }`}
    >
      {grade}
    </span>
  );
}

/** Placeholder crest (shield, open book, laurels) until the school provides its own. */
function Crest() {
  return (
    <svg viewBox="0 0 80 80" className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
      {/* laurels */}
      <g fill="#f0a500">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse
              cx={14 + i * 2}
              cy={62 - i * 9}
              rx="4"
              ry="2.2"
              transform={`rotate(-50 ${14 + i * 2} ${62 - i * 9})`}
            />
            <ellipse
              cx={66 - i * 2}
              cy={62 - i * 9}
              rx="4"
              ry="2.2"
              transform={`rotate(50 ${66 - i * 2} ${62 - i * 9})`}
            />
          </g>
        ))}
      </g>
      {/* shield */}
      <path d="M40 6l24 8v20c0 18-11 30-24 36C27 64 16 52 16 34V14z" fill="#f0a500" />
      <path d="M40 10l20 6.5V34c0 15-9 25.5-20 31-11-5.5-20-16-20-31V16.5z" fill="#1e3a8a" />
      {/* book */}
      <path
        d="M27 27c4.5-1.6 9-1.1 13 1.6v17c-4-2.7-8.5-3.2-13-1.6zm26 0c-4.5-1.6-9-1.1-13 1.6v17c4-2.7 8.5-3.2 13-1.6z"
        fill="#ffffff"
      />
      <path d="M34 54h12" stroke="#f0a500" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Waves({ bottom }: { bottom?: boolean }) {
  return (
    <svg
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-12 w-full sm:h-16 print:hidden ${
        bottom ? 'bottom-0 rotate-180' : 'top-0'
      }`}
    >
      <path d="M0 0h400v22c-60 18-120-14-200 6S60 46 0 30z" fill="#dbeafe" opacity="0.7" />
      <path d="M0 0h400v12c-70 16-130-10-210 8S50 34 0 20z" fill="#bfdbfe" opacity="0.5" />
    </svg>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-semibold text-ink">{children}</dd>
    </>
  );
}

function SummaryTile({
  icon: Icon,
  tone,
  label,
  value,
  note,
}: {
  icon: LucideIcon;
  tone: [string, string];
  label: string;
  value: ReactNode;
  note?: string;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center rounded-xl px-1 py-2.5 text-center sm:py-3 ${tone[0]}`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-white/70 sm:h-9 sm:w-9 ${tone[1]}`}
      >
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </span>
      <p className="mt-1 text-[10px] leading-tight text-ink sm:text-sm">{label}</p>
      <p className="text-[15px] font-bold leading-tight text-brand-navy sm:text-2xl">{value}</p>
      {note && <p className="text-[10px] leading-tight text-ink-muted sm:text-xs">{note}</p>}
    </div>
  );
}

function ColHead({
  icon: Icon,
  children,
  center,
}: {
  icon: LucideIcon;
  children: string;
  center?: boolean;
}) {
  return (
    <th className={`px-1.5 py-2.5 font-semibold sm:px-4 ${center ? 'text-center' : 'text-left'}`}>
      <span className={`inline-flex items-center gap-1.5 ${center ? 'justify-center' : ''}`}>
        <Icon className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
        {children}
      </span>
    </th>
  );
}

/** The printable report card. */
export function ReportCardView({ card: c }: { card: ReportCard }) {
  const r = c.result;
  const passed = r.result === 'PASS';
  return (
    <article className="relative overflow-hidden rounded-2xl bg-white px-3.5 pb-14 pt-10 shadow-sm ring-1 ring-gray-200/80 sm:px-8 sm:pb-20 sm:pt-14 print:rounded-none print:px-0 print:pb-0 print:pt-0 print:shadow-none print:ring-0">
      <Waves />
      <Waves bottom />

      {/* School */}
      <header className="relative flex items-center justify-center gap-3 sm:gap-5">
        <Crest />
        <span className="h-12 w-px bg-gray-300 sm:h-16" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight text-brand-navy sm:text-3xl">
            {c.school.name}
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted sm:text-sm">
            {c.school.address}
          </p>
        </div>
      </header>

      <div className="relative mt-4 text-center sm:mt-6">
        <h1 className="inline-block skew-x-[-12deg] bg-blue-100 px-6 py-1 sm:px-10">
          <span className="inline-block skew-x-[12deg] text-[12px] font-bold uppercase tracking-[0.3em] text-brand-navy sm:text-sm">
            Report card
          </span>
        </h1>
        <div className="mt-2.5 flex items-center gap-3 sm:mt-3 sm:gap-5">
          <span className="h-px flex-1 bg-gray-300" aria-hidden="true" />
          <h2 className="text-[15px] font-bold text-brand-navy sm:text-2xl">
            {c.exam.name} ({EXAM_TYPE_LABELS[c.exam.examType]}) · {c.enrolment.academicYear}
          </h2>
          <span className="h-px flex-1 bg-gray-300" aria-hidden="true" />
        </div>
        {!c.exam.final && (
          <p className="mt-1.5 text-xs font-semibold text-amber-700">
            Provisional — results not yet finalised
          </p>
        )}
      </div>

      {/* Student */}
      <section
        aria-label="Student"
        className="relative mt-4 flex flex-col gap-3 rounded-xl bg-blue-50/80 p-3 ring-1 ring-blue-100 sm:mt-6 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
      >
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-brand-navy sm:h-16 sm:w-16">
            <UserRound className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden="true" />
          </span>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[12.5px] sm:text-sm">
            <Detail label="Student">{c.student.name}</Detail>
            <Detail label="Admission no.">{c.student.admissionNumber}</Detail>
            <Detail label="Class">
              {c.enrolment.className} – {c.enrolment.sectionName}
              {c.enrolment.rollNumber ? ` · Roll ${c.enrolment.rollNumber}` : ''}
            </Detail>
          </dl>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-blue-100 pt-2.5 text-[12.5px] sm:ml-auto sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-sm">
          <Detail label="Date of birth">{formatDate(c.student.dateOfBirth)}</Detail>
          {c.student.guardianName && (
            <Detail label="Parent / guardian">{c.student.guardianName}</Detail>
          )}
        </dl>
      </section>

      {/* Marks */}
      <div className="relative mt-4 overflow-hidden rounded-xl ring-1 ring-gray-200 sm:mt-6">
        <table data-fit className="w-full text-[12.5px] sm:text-sm">
          <thead className="bg-blue-50 text-brand-navy">
            <tr>
              <ColHead icon={ClipboardList}>Subject</ColHead>
              <ColHead icon={Pencil} center>
                Marks
              </ColHead>
              <ColHead icon={ChartColumn} center>
                Total
              </ColHead>
              <ColHead icon={Star} center>
                Grade
              </ColHead>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {r.subjects.map((s) => (
              <tr key={s.classSubjectId}>
                <td className="px-2 py-2 sm:px-4">
                  <span className="flex items-center gap-2 sm:gap-3">
                    <SubjectTile label={s.subjectName} small />
                    <span className="min-w-0 font-medium text-ink">
                      {s.subjectName}
                      {s.optional && (
                        <span className="block text-[11px] font-normal text-ink-muted">
                          optional
                        </span>
                      )}
                    </span>
                  </span>
                </td>
                <td className="px-1.5 py-2 text-center text-ink sm:px-4">
                  {s.components.map((comp, i) => (
                    <span
                      key={i}
                      className={`block whitespace-nowrap ${!comp.passed ? 'text-red-700' : ''}`}
                    >
                      {comp.name ? `${comp.name} ` : ''}
                      {comp.absent ? 'AB' : (comp.obtained ?? '—')} / {comp.max}
                    </span>
                  ))}
                </td>
                <td
                  className={`whitespace-nowrap px-1.5 py-2 text-center sm:px-4 ${!s.passed ? 'font-semibold text-red-700' : ''}`}
                >
                  {s.obtained} / {s.max}
                </td>
                <td className="px-1.5 py-2 text-center sm:px-4">
                  <GradePill grade={s.grade} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-blue-50/80 text-brand-navy">
            <tr>
              <td className="px-3 py-2.5 text-[15px] font-bold sm:px-4 sm:text-lg">Total</td>
              <td />
              <td className="whitespace-nowrap px-1.5 py-2.5 text-center text-[15px] font-bold sm:px-4 sm:text-lg">
                {r.obtained} / {r.max}
              </td>
              <td className="px-1.5 py-2.5 text-center sm:px-4">
                <GradePill grade={r.grade} large />
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Summary */}
      <div className="relative mt-4 grid grid-cols-4 gap-1.5 sm:mt-6 sm:gap-3">
        <SummaryTile
          icon={Percent}
          tone={['bg-blue-50', 'text-blue-600']}
          label="Percentage"
          value={`${r.percentage}%`}
        />
        <SummaryTile
          icon={passed ? Check : X}
          tone={passed ? ['bg-green-50', 'text-green-600'] : ['bg-red-50', 'text-red-600']}
          label="Result"
          value={r.result === 'PASS' ? 'Pass' : r.result === 'FAIL' ? 'Fail' : 'Incomplete'}
          note={r.division ?? undefined}
        />
        <SummaryTile
          icon={Trophy}
          tone={['bg-amber-50', 'text-amber-600']}
          label="Rank in section"
          value={r.rank ? `${r.rank} of ${c.sectionSize}` : '—'}
        />
        <SummaryTile
          icon={CalendarCheck}
          tone={['bg-violet-50', 'text-violet-600']}
          label="Attendance"
          value={c.attendance?.percentage != null ? `${c.attendance.percentage}%` : '—'}
          note={c.attendance ? `${c.attendance.present}/${c.attendance.marked} days` : undefined}
        />
      </div>

      {/* Signatures */}
      <div className="relative mt-12 grid grid-cols-3 gap-4 text-center text-[12px] text-ink sm:mt-16 sm:gap-8 sm:text-sm">
        <div className="border-t border-gray-400 pt-1.5">
          Class teacher
          {c.classTeacher && <span className="block font-medium">{c.classTeacher}</span>}
        </div>
        <div className="border-t border-gray-400 pt-1.5">Principal</div>
        <div className="border-t border-gray-400 pt-1.5">Parent / guardian</div>
      </div>
    </article>
  );
}
