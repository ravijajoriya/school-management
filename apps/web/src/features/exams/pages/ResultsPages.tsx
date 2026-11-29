import { EXAM_TYPE_LABELS, type ResultStatus } from '@school/shared';
import { ArrowLeft, ChartColumn, FileText, Printer, Sheet, SquareCheckBig } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Alert, Button, Card, EmptyState, PageSpinner, Select } from '@/components/ui';
import { errorMessages } from '@/lib/api-client';
import { formatDate } from '@/lib/format';
import { PapersCard } from '../components/ExamDetailParts';
import {
  ClassRankCard,
  MarksSheetCard,
  ResultStats,
  ResultsHero,
  SubjectPerformanceCard,
} from '../components/ResultsParts';
import { useExamination, useExamProgress, useReportCard, useSectionResults } from '../exams-api';
import { ExportButtons } from '@/features/reports/components/ExportButtons';

const RESULT_LABEL: Record<ResultStatus, string> = {
  PASS: 'Pass',
  FAIL: 'Fail',
  INCOMPLETE: 'Incomplete',
};

type ResultsView = 'overview' | 'sheet' | 'subjects';

export function SectionResultsPage() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const sectionId = params.get('sectionId') ?? '';
  const requested = params.get('view');
  const view: ResultsView =
    requested === 'sheet' || requested === 'subjects' ? requested : 'overview';
  const setView = (v: ResultsView) =>
    setParams(
      { ...(sectionId ? { sectionId } : {}), ...(v === 'overview' ? {} : { view: v }) },
      { replace: true },
    );
  const progress = useExamProgress(id);
  const exam = useExamination(id);
  const sections = [
    ...new Map((progress.data ?? []).map((r) => [r.sectionId, r.sectionLabel])).entries(),
  ];
  const results = useSectionResults(id, sectionId);
  const r = results.data;
  const tabs: [ResultsView, string, typeof Sheet][] = [
    ['overview', 'Overview', SquareCheckBig],
    ['sheet', 'Marks sheet', Sheet],
    ['subjects', 'Subject performance', ChartColumn],
  ];
  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to={`/admin/exams/${id}`}
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-brand-navy hover:underline print:hidden"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to exam
      </Link>
      {r ? (
        <ResultsHero results={r} exam={exam.data} />
      ) : (
        <h1 className="mb-3 text-xl font-bold text-brand-navy">Results</h1>
      )}

      {r && (
        <nav
          aria-label="Result views"
          className="mb-3 flex overflow-x-auto border-b border-gray-200 sm:mb-4 print:hidden"
        >
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-current={view === key ? 'page' : undefined}
              className={`inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-2 pb-2.5 pt-1 text-[12.5px] font-medium transition-colors sm:flex-none sm:px-4 sm:text-sm ${
                view === key
                  ? 'border-brand-navy font-semibold text-brand-navy'
                  : 'border-transparent text-ink-muted hover:text-brand-navy'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {key === 'subjects' ? (
                <span>
                  <span className="hidden min-[400px]:inline">Subject </span>
                  <span className="min-[400px]:hidden">Subjects</span>
                  <span className="hidden min-[400px]:inline">performance</span>
                </span>
              ) : (
                label
              )}
            </button>
          ))}
        </nav>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4 print:hidden">
        <Select
          key={sections.length}
          value={sectionId}
          onChange={(e) =>
            setParams({ sectionId: e.target.value, ...(view === 'overview' ? {} : { view }) })
          }
          aria-label="Section"
          className="w-full sm:w-56"
        >
          <option value="">Select section</option>
          {sections.map(([sid, label]) => (
            <option key={sid} value={sid}>
              {label}
            </option>
          ))}
        </Select>
        <div className="flex w-full gap-1.5 sm:w-auto sm:gap-2 [&_button]:flex-auto [&_button]:gap-1 [&_button]:whitespace-nowrap [&_button]:px-2 [&_button]:text-xs sm:[&_button]:gap-2 sm:[&_button]:px-3 sm:[&_button]:text-sm">
          {sectionId && (
            <ExportButtons
              report="exam-results"
              params={{ examinationId: id, sectionId }}
              size="md"
              className="contents"
            />
          )}
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" /> Print
          </Button>
          {r && (
            <Button variant="secondary" onClick={() => setView('sheet')}>
              <FileText className="h-4 w-4" aria-hidden="true" /> Report cards
            </Button>
          )}
        </div>
      </div>

      {!sectionId ? (
        <EmptyState title="Choose a section" />
      ) : results.isLoading ? (
        <PageSpinner />
      ) : results.isError || !r ? (
        <Alert>{errorMessages(results.error)[0]}</Alert>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {!r.exam.final && (
            <Alert tone="warning">These results are provisional until the exam is finalised.</Alert>
          )}
          {view === 'overview' && (
            <>
              <ResultStats overall={r.overall} />
              {exam.data && <PapersCard exam={exam.data} />}
              <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                <SubjectPerformanceCard subjects={r.subjects} />
                <ClassRankCard students={r.students} onViewAll={() => setView('sheet')} />
              </div>
              <MarksSheetCard examId={id} results={r} />
            </>
          )}
          {view === 'sheet' && <MarksSheetCard examId={id} results={r} />}
          {view === 'subjects' && <SubjectPerformanceCard subjects={r.subjects} full />}
        </div>
      )}
    </div>
  );
}

export function ReportCardPage() {
  const { id = '', enrolmentId = '' } = useParams();
  const card = useReportCard(id, enrolmentId);
  if (card.isLoading) return <PageSpinner />;
  if (card.isError || !card.data) return <Alert>{errorMessages(card.error)[0]}</Alert>;
  const c = card.data;
  const r = c.result;
  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" /> Print report card
        </Button>
      </div>
      <Card className="p-8 print:border-0 print:shadow-none">
        <div className="border-b border-gray-300 pb-4 text-center">
          <h1 className="text-xl font-bold text-brand-navy">{c.school.name}</h1>
          <p className="text-xs text-ink-muted">{c.school.address}</p>
          <p className="mt-3 text-sm font-semibold uppercase tracking-wide">
            Report card · {c.exam.name} ({EXAM_TYPE_LABELS[c.exam.examType]}) ·{' '}
            {c.enrolment.academicYear}
          </p>
          {!c.exam.final && (
            <p className="mt-1 text-xs font-semibold text-amber-700">
              Provisional — results not yet finalised
            </p>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-ink-muted">Student</dt>
          <dd className="text-right font-medium">{c.student.name}</dd>
          <dt className="text-ink-muted">Admission no.</dt>
          <dd className="text-right">{c.student.admissionNumber}</dd>
          <dt className="text-ink-muted">Class</dt>
          <dd className="text-right">
            {c.enrolment.className} – {c.enrolment.sectionName}
            {c.enrolment.rollNumber ? ` · Roll ${c.enrolment.rollNumber}` : ''}
          </dd>
          <dt className="text-ink-muted">Date of birth</dt>
          <dd className="text-right">{formatDate(c.student.dateOfBirth)}</dd>
          {c.student.guardianName && (
            <>
              <dt className="text-ink-muted">Parent / guardian</dt>
              <dd className="text-right">{c.student.guardianName}</dd>
            </>
          )}
        </dl>
        <table data-fit className="mt-5 w-full text-sm">
          <thead className="border-y border-gray-300 text-left text-xs uppercase text-ink-muted">
            <tr>
              <th className="py-2 font-medium">Subject</th>
              <th className="py-2 font-medium">Marks</th>
              <th className="py-2 text-right font-medium">Total</th>
              <th className="py-2 text-right font-medium">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {r.subjects.map((s) => (
              <tr key={s.classSubjectId}>
                <td className="py-2 font-medium">
                  {s.subjectName}
                  {s.optional && <span className="text-xs text-ink-muted"> (optional)</span>}
                </td>
                <td className="py-2 text-ink-muted">
                  {s.components.map((comp, i) => (
                    <span key={i} className={!comp.passed ? 'text-red-700' : ''}>
                      {i > 0 && ' + '}
                      {comp.name ? `${comp.name} ` : ''}
                      {comp.absent ? 'AB' : (comp.obtained ?? '—')}/{comp.max}
                    </span>
                  ))}
                </td>
                <td className={`py-2 text-right ${!s.passed ? 'font-semibold text-red-700' : ''}`}>
                  {s.obtained}/{s.max}
                </td>
                <td className="py-2 text-right font-semibold">{s.grade ?? '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-gray-300">
            <tr>
              <td className="py-2 font-semibold">Total</td>
              <td />
              <td className="py-2 text-right font-bold">
                {r.obtained}/{r.max}
              </td>
              <td className="py-2 text-right font-bold">{r.grade ?? '—'}</td>
            </tr>
          </tfoot>
        </table>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-ink-muted">Percentage</p>
            <p className="font-semibold">{r.percentage}%</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Result</p>
            <p className="font-semibold">
              {RESULT_LABEL[r.result]}
              {r.division ? ` · ${r.division}` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Rank in section</p>
            <p className="font-semibold">{r.rank ? `${r.rank} of ${c.sectionSize}` : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Attendance</p>
            <p className="font-semibold">
              {c.attendance
                ? `${c.attendance.present}/${c.attendance.marked} (${c.attendance.percentage}%)`
                : '—'}
            </p>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6 text-center text-xs text-ink-muted">
          <span className="border-t border-gray-400 pt-1">
            Class teacher{c.classTeacher ? `: ${c.classTeacher}` : ''}
          </span>
          <span className="border-t border-gray-400 pt-1">Principal</span>
          <span className="border-t border-gray-400 pt-1">Parent / guardian</span>
        </div>
      </Card>
    </div>
  );
}
