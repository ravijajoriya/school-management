import {
  ArrowLeft,
  ChartColumn,
  Download,
  FileText,
  Printer,
  Sheet,
  SquareCheckBig,
} from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Alert, Button, EmptyState, PageSpinner, Select } from '@/components/ui';
import { errorMessages } from '@/lib/api-client';
import { PapersCard } from '../components/ExamDetailParts';
import { ReportCardView } from '../components/ReportCardView';
import {
  ClassRankCard,
  MarksSheetCard,
  ResultStats,
  ResultsHero,
  SubjectPerformanceCard,
} from '../components/ResultsParts';
import { useExamination, useExamProgress, useReportCard, useSectionResults } from '../exams-api';
import { ExportButtons } from '@/features/reports/components/ExportButtons';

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
  /** The browser's print dialog saves a PDF; give the file a useful name. */
  const print = () => {
    const title = document.title;
    document.title = `Report card - ${c.student.name} - ${c.exam.name} ${c.enrolment.academicYear}`;
    window.print();
    document.title = title;
  };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center gap-2 sm:mb-4 print:hidden">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="mr-auto inline-flex items-center gap-1.5 text-sm text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
        <Button
          variant="secondary"
          onClick={print}
          className="gap-1 !px-2.5 text-xs sm:gap-2 sm:!px-4 sm:text-sm"
          title="Opens the print dialog — choose “Save as PDF”"
        >
          <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
        </Button>
        <Button onClick={print} className="gap-1 !px-2.5 text-xs sm:gap-2 sm:!px-4 sm:text-sm">
          <Printer className="h-4 w-4" aria-hidden="true" /> Print report card
        </Button>
      </div>
      <ReportCardView card={c} />
    </div>
  );
}
