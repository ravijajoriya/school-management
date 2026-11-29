import {
  DEFAULT_GRADE_BANDS,
  EXAM_COMPONENTS,
  EXAM_TYPE_LABELS,
  EXAM_TYPES,
  PERMISSIONS,
  type ExamStatus,
  type ExamType,
  type ExaminationItem,
  type GradingScaleItem,
} from '@school/shared';
import {
  ArrowLeft,
  CalendarDays,
  ChartColumn,
  FileText,
  LayoutGrid,
  CircleCheck,
  Hourglass,
  Layers,
  Plus,
  Trash2,
  UsersRound,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  PageSpinner,
  Select,
} from '@/components/ui';
import { YearPicker } from '@/features/admin/components/YearPicker';
import { useStructure, useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { HeroCard } from '@/components/common/HeroCard';
import { ClassExamsCard, ExamStatTile, ExamsIllustration } from '../components/ExamListParts';
import { ExamHero, MarksProgressCard, PapersCard } from '../components/ExamDetailParts';
import { MarksSheetPanel } from '../components/MarksSheetPanel';
import {
  useExamActions,
  useExamination,
  useExaminations,
  useExamProgress,
  useGradingScales,
  useSaveGradingScale,
} from '../exams-api';
import { useConfirm } from '@/lib/dialogs';

// --- List ----------------------------------------------------------------------------------

export function ExamsPage() {
  const { can } = useAuth();
  const { years, yearId, setYearId, year } = useYearSelection();
  const exams = useExaminations(yearId);
  const [creating, setCreating] = useState(false);
  const list = exams.data ?? [];
  const byClass = new Map<string, ExaminationItem[]>();
  list.forEach((e) => byClass.set(e.class.name, [...(byClass.get(e.class.name) ?? []), e]));
  const count = (...st: ExamStatus[]) => list.filter((e) => st.includes(e.status)).length;
  return (
    <div className="mx-auto max-w-5xl">
      <HeroCard
        title="Examinations"
        description="Set up exams per class, open marks entry for teachers, approve marks and publish results."
        illustration={<ExamsIllustration />}
      />

      <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <CalendarDays
            className="pointer-events-none absolute left-2 top-1/2 z-10 sm:left-3 h-4 w-4 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <YearPicker
            yearId={yearId}
            onChange={setYearId}
            years={years.data}
            className="w-full !pl-7 !pr-6 sm:!pl-9"
          />
        </div>
        {can(PERMISSIONS.EXAMS_MANAGE) && year?.status !== 'CLOSED' && (
          <Button
            onClick={() => setCreating(true)}
            className="shrink-0 gap-1 !px-2.5 sm:ml-auto sm:gap-2 sm:!px-4"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> New exam
          </Button>
        )}
      </div>

      {list.length > 0 && (
        <Card className="mb-3 grid grid-cols-4 gap-1.5 p-1.5 sm:mb-4 sm:gap-3 sm:p-3">
          <ExamStatTile icon={Layers} tone="blue" value={list.length} label="Total exams" />
          <ExamStatTile
            icon={Hourglass}
            tone="amber"
            value={count('SCHEDULED', 'MARKS_ENTRY')}
            label="In progress"
            title="Scheduled or open for marks entry"
          />
          <ExamStatTile
            icon={CircleCheck}
            tone="green"
            value={count('FINALIZED')}
            label="Finalised"
          />
          <ExamStatTile icon={UsersRound} tone="violet" value={byClass.size} label="Classes" />
        </Card>
      )}

      {exams.isLoading ? (
        <PageSpinner />
      ) : !list.length ? (
        <Card>
          <EmptyState title="No exams for this year yet" />
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {[...byClass.entries()].map(([className, items], i) => (
            <ClassExamsCard
              key={`${yearId}-${className}`}
              className={className}
              exams={items}
              defaultOpen={i < 2}
            />
          ))}
        </div>
      )}
      {creating && <CreateExamModal yearId={yearId} onClose={() => setCreating(false)} />}
    </div>
  );
}

function CreateExamModal({ yearId, onClose }: { yearId: string; onClose: () => void }) {
  const navigate = useNavigate();
  const structure = useStructure(yearId);
  const scales = useGradingScales();
  const { create } = useExamActions();
  const [form, setForm] = useState({
    classId: '',
    name: '',
    examType: 'UNIT_TEST' as ExamType,
    startDate: '',
    endDate: '',
    gradingScaleId: '',
  });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setErrs({});
    setError(null);
    try {
      const exam = await create.mutateAsync({ academicYearId: yearId, ...form });
      navigate(`/admin/exams/${exam.id}`);
    } catch (e) {
      const r = splitFieldErrors(e);
      setErrs(r.fields);
      setError(r.general[0] ?? null);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title="New exam"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={create.isPending}>
            Create
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Class" htmlFor="ex-class" error={errs.classId} required>
            <Select
              id="ex-class"
              value={form.classId}
              onChange={(e) => setForm((f) => ({ ...f, classId: e.target.value }))}
            >
              <option value="">Select class</option>
              {(structure.data ?? [])
                .filter((c) => c.sections.length > 0)
                .map((c) => (
                  <option key={c.class.id} value={c.class.id}>
                    {c.class.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Type" htmlFor="ex-type">
            <Select
              id="ex-type"
              value={form.examType}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  examType: e.target.value as ExamType,
                  name: f.name || EXAM_TYPE_LABELS[e.target.value as ExamType],
                }))
              }
            >
              {EXAM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {EXAM_TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Name" htmlFor="ex-name" error={errs.name} required>
            <Input
              id="ex-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Unit Test 1"
            />
          </Field>
          <Field
            label="Grading scale"
            htmlFor="ex-scale"
            hint="Empty = the most specific active scale"
          >
            <Select
              id="ex-scale"
              value={form.gradingScaleId}
              onChange={(e) => setForm((f) => ({ ...f, gradingScaleId: e.target.value }))}
            >
              <option value="">Automatic</option>
              {(scales.data ?? [])
                .filter((s) => s.isActive)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Starts" htmlFor="ex-start" error={errs.startDate}>
            <Input
              id="ex-start"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
            />
          </Field>
          <Field label="Ends" htmlFor="ex-end" error={errs.endDate}>
            <Input
              id="ex-end"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}

// --- Detail ----------------------------------------------------------------------------------

export function ExamDetailPage() {
  const confirm = useConfirm();
  const { id = '' } = useParams();
  const exam = useExamination(id);
  const progress = useExamProgress(id, !!exam.data && exam.data.status !== 'DRAFT');
  const { setStatus, finalize } = useExamActions();
  const { can } = useAuth();
  const manage = can(PERMISSIONS.EXAMS_MANAGE);
  const [editingSubjects, setEditingSubjects] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'progress' ? 'progress' : 'overview';
  const setTab = (t: 'overview' | 'progress') =>
    setParams(t === 'overview' ? {} : { tab: t }, { replace: true });
  if (exam.isLoading) return <PageSpinner />;
  if (exam.isError || !exam.data) return <Alert>{errorMessages(exam.error)[0]}</Alert>;
  const e = exam.data;
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setMessage(null);
    try {
      await fn();
      setMessage({ tone: 'success', text: ok });
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessages(err).join(' · ') });
    }
  };
  const sections = [
    ...new Map((progress.data ?? []).map((r) => [r.sectionId, r.sectionLabel])).entries(),
  ];
  const showProgress = e.status !== 'DRAFT';
  const progressCard = showProgress && (
    <MarksProgressCard
      examId={id}
      status={e.status}
      rows={progress.data}
      loading={progress.isLoading}
    />
  );
  const tabClass = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1 whitespace-nowrap border-b-2 px-1.5 pb-2.5 pt-1 text-[12px] font-medium min-[400px]:px-2.5 min-[400px]:text-[13px] sm:gap-1.5 transition-colors sm:px-4 sm:text-sm ${
      active
        ? 'border-brand-navy font-semibold text-brand-navy'
        : 'border-transparent text-ink-muted hover:text-brand-navy'
    }`;

  const actions = manage && (
    <>
      {e.status === 'DRAFT' && (
        <Button
          onClick={() =>
            run(
              () => setStatus.mutateAsync({ id, status: 'SCHEDULED' }),
              'Exam scheduled — teachers can see it.',
            )
          }
        >
          Schedule
        </Button>
      )}
      {e.status === 'SCHEDULED' && (
        <>
          <Button
            variant="secondary"
            onClick={() =>
              run(() => setStatus.mutateAsync({ id, status: 'DRAFT' }), 'Back to draft.')
            }
          >
            Back to draft
          </Button>
          <Button
            onClick={() =>
              run(
                () => setStatus.mutateAsync({ id, status: 'MARKS_ENTRY' }),
                'Marks entry is open for teachers.',
              )
            }
          >
            Open marks entry
          </Button>
        </>
      )}
      {e.status === 'MARKS_ENTRY' && (
        <>
          <Button
            variant="secondary"
            onClick={() =>
              run(() => setStatus.mutateAsync({ id, status: 'SCHEDULED' }), 'Marks entry paused.')
            }
          >
            Pause marks entry
          </Button>
          <Button
            onClick={async () => {
              if (
                await confirm({
                  title: 'Finalise results?',
                  message: 'Marks and grades are locked permanently after this.',
                  confirmLabel: 'Finalise',
                })
              )
                void run(() => finalize.mutateAsync(id), 'Results finalised and locked.');
            }}
            loading={finalize.isPending}
          >
            Finalise results
          </Button>
        </>
      )}
    </>
  );
  const hasActions = manage && e.status !== 'FINALIZED';

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/admin/exams"
        className="mb-3 inline-flex items-center gap-1.5 text-sm text-brand-navy hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Examinations
      </Link>
      <ExamHero exam={e} />

      {hasActions && (
        <div className="mb-3 flex flex-wrap justify-end gap-2 sm:mb-4 [&>button]:flex-1 sm:[&>button]:flex-none">
          {actions}
        </div>
      )}
      {message && (
        <div className="mb-3 sm:mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <nav
        aria-label="Exam sections"
        className="mb-3 flex gap-1 overflow-x-auto border-b border-gray-200 sm:mb-4"
      >
        <button
          type="button"
          className={tabClass(tab === 'overview')}
          onClick={() => setTab('overview')}
          aria-current={tab === 'overview' ? 'page' : undefined}
        >
          <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" /> Overview
        </button>
        {showProgress && (
          <button
            type="button"
            className={tabClass(tab === 'progress')}
            onClick={() => setTab('progress')}
            aria-current={tab === 'progress' ? 'page' : undefined}
          >
            <ChartColumn className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>
              <span className="hidden sm:inline">Marks p</span>
              <span className="sm:hidden">P</span>rogress
            </span>
          </button>
        )}
        {showProgress &&
          sections.map(([sid, label]) => (
            <Link
              key={sid}
              to={`/admin/exams/${id}/results?sectionId=${sid}`}
              className={tabClass(false)}
            >
              <FileText
                className="hidden h-3.5 w-3.5 min-[400px]:block sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              Results {label.split('– ')[1] ? `– ${label.split('– ')[1]}` : label}
            </Link>
          ))}
      </nav>

      <div className="space-y-3 sm:space-y-4">
        {tab === 'overview' && (
          <>
            <PapersCard
              exam={e}
              onEdit={
                manage && (e.status === 'DRAFT' || e.status === 'SCHEDULED')
                  ? () => setEditingSubjects(true)
                  : undefined
              }
            />
            {progressCard}
          </>
        )}
        {tab === 'progress' && progressCard}
      </div>
      {editingSubjects && <PapersModal exam={e} onClose={() => setEditingSubjects(false)} />}
    </div>
  );
}

interface PaperDraft {
  classSubjectId: string;
  componentName: string;
  maxMarks: string;
  passMarks: string;
  examDate: string;
}

function PapersModal({ exam, onClose }: { exam: ExaminationItem; onClose: () => void }) {
  const structure = useStructure(exam.academicYear.id);
  const { setSubjects } = useExamActions();
  const subjects = structure.data?.find((c) => c.class.id === exam.class.id)?.subjects ?? [];
  const [rows, setRows] = useState<PaperDraft[]>(() =>
    exam.subjects.length
      ? exam.subjects.map((s) => ({
          classSubjectId: s.classSubjectId,
          componentName: s.componentName ?? '',
          maxMarks: String(s.maxMarks),
          passMarks: String(s.passMarks),
          examDate: s.examDate ?? '',
        }))
      : [],
  );
  const [error, setError] = useState<string | null>(null);
  const setRow = (i: number, patch: Partial<PaperDraft>) =>
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const addAll = () =>
    setRows(
      subjects.map((s) => ({
        classSubjectId: s.id,
        componentName: '',
        maxMarks: '100',
        passMarks: '',
        examDate: '',
      })),
    );
  const submit = async () => {
    setError(null);
    try {
      await setSubjects.mutateAsync({
        id: exam.id,
        subjects: rows.map((r) => ({
          classSubjectId: r.classSubjectId,
          componentName: r.componentName,
          maxMarks: r.maxMarks,
          passMarks: r.passMarks === '' ? undefined : r.passMarks,
          examDate: r.examDate,
        })) as never,
      });
      onClose();
    } catch (e) {
      setError(
        errorMessages(e)
          .map((m) => m.replace(/^[\w.]+: /, ''))
          .join(' · '),
      );
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`Papers · ${exam.name}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={setSubjects.isPending} disabled={!rows.length}>
            Save papers
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {error && <Alert>{error}</Alert>}
        <p className="text-sm text-ink-muted">
          Add a row per paper. Split a subject into components (Theory / Practical) by adding it
          twice. Pass marks default to 33% of the maximum.
        </p>
        {!rows.length && subjects.length > 0 && (
          <Button size="sm" variant="secondary" onClick={addAll}>
            Add all {subjects.length} subjects of {exam.class.name}
          </Button>
        )}
        {rows.map((r, i) => (
          <div
            key={i}
            className="grid items-end gap-2 sm:grid-cols-[1.4fr_1fr_90px_90px_140px_auto]"
          >
            <Field label={i === 0 ? 'Subject' : ''} htmlFor={`pp-s-${i}`}>
              <Select
                id={`pp-s-${i}`}
                value={r.classSubjectId}
                onChange={(e) => setRow(i, { classSubjectId: e.target.value })}
                aria-label={`Subject ${i + 1}`}
              >
                <option value="">Select</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject.name}
                    {s.subjectType === 'OPTIONAL' ? ' (optional)' : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={i === 0 ? 'Component' : ''} htmlFor={`pp-c-${i}`}>
              <Input
                id={`pp-c-${i}`}
                list="exam-components"
                value={r.componentName}
                onChange={(e) => setRow(i, { componentName: e.target.value })}
                placeholder="(whole subject)"
                aria-label={`Component ${i + 1}`}
              />
            </Field>
            <Field label={i === 0 ? 'Max' : ''} htmlFor={`pp-m-${i}`}>
              <Input
                id={`pp-m-${i}`}
                type="number"
                min={1}
                value={r.maxMarks}
                onChange={(e) => setRow(i, { maxMarks: e.target.value })}
                aria-label={`Max marks ${i + 1}`}
              />
            </Field>
            <Field label={i === 0 ? 'Pass' : ''} htmlFor={`pp-p-${i}`}>
              <Input
                id={`pp-p-${i}`}
                type="number"
                min={0}
                value={r.passMarks}
                onChange={(e) => setRow(i, { passMarks: e.target.value })}
                placeholder="33%"
                aria-label={`Pass marks ${i + 1}`}
              />
            </Field>
            <Field label={i === 0 ? 'Date' : ''} htmlFor={`pp-d-${i}`}>
              <Input
                id={`pp-d-${i}`}
                type="date"
                value={r.examDate}
                onChange={(e) => setRow(i, { examDate: e.target.value })}
                aria-label={`Exam date ${i + 1}`}
              />
            </Field>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
              aria-label={`Remove paper ${i + 1}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <datalist id="exam-components">
          {EXAM_COMPONENTS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            setRows((x) => [
              ...x,
              {
                classSubjectId: '',
                componentName: '',
                maxMarks: '100',
                passMarks: '',
                examDate: '',
              },
            ])
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add paper
        </Button>
      </div>
    </Modal>
  );
}

// --- Marks (office) ------------------------------------------------------------------------

export function ExamMarksPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  return (
    <div className="max-w-5xl">
      <Link
        to={`/admin/exams/${id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to exam
      </Link>
      <MarksSheetPanel
        examSubjectId={params.get('subject') ?? ''}
        sectionId={params.get('section') ?? ''}
      />
    </div>
  );
}

// --- Grading scales --------------------------------------------------------------------------

export function GradingScalesPage() {
  const { can } = useAuth();
  const scales = useGradingScales();
  const [editing, setEditing] = useState<GradingScaleItem | 'new' | null>(null);
  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Grading scales"
        description="Percentage bands that turn marks into grades. A scale used by a finalised exam is locked so published results never change."
        actions={
          can(PERMISSIONS.EXAMS_MANAGE) && (
            <Button onClick={() => setEditing('new')}>New scale</Button>
          )
        }
      />
      {scales.isLoading ? (
        <PageSpinner />
      ) : !scales.data?.length ? (
        <EmptyState
          title="No grading scale yet"
          description="Create one before finalising any exam — a standard 8-point scale is suggested."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {scales.data.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-brand-navy">{s.name}</h2>
                  <p className="text-xs text-ink-muted">
                    {[s.academicYear?.name ?? 'Any year', s.class?.name ?? 'all classes'].join(
                      ' · ',
                    )}{' '}
                    {!s.isActive && '· inactive'}
                  </p>
                </div>
                {s.locked ? (
                  <Badge tone="navy">Locked</Badge>
                ) : (
                  can(PERMISSIONS.EXAMS_MANAGE) && (
                    <Button size="sm" variant="ghost" onClick={() => setEditing(s)}>
                      Edit
                    </Button>
                  )
                )}
              </div>
              <table className="mt-2 w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  {s.bands.map((b) => (
                    <tr key={b.gradeLabel}>
                      <td className="py-1 font-semibold">{b.gradeLabel}</td>
                      <td className="py-1 text-ink-muted">
                        {b.minPercentage}–{b.maxPercentage}%
                      </td>
                      <td className="py-1 text-ink-muted">{b.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
      )}
      {editing && (
        <ScaleModal scale={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function ScaleModal({ scale, onClose }: { scale: GradingScaleItem | null; onClose: () => void }) {
  const save = useSaveGradingScale();
  const [name, setName] = useState(scale?.name ?? 'Standard 8-point');
  const [isActive, setActive] = useState(scale?.isActive ?? true);
  const [bands, setBands] = useState(() =>
    (scale?.bands ?? DEFAULT_GRADE_BANDS).map((b) => ({
      minPercentage: String(b.minPercentage),
      maxPercentage: String(b.maxPercentage),
      gradeLabel: b.gradeLabel,
      remark: b.remark ?? '',
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const setBand = (i: number, patch: Partial<(typeof bands)[number]>) =>
    setBands((b) => b.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const submit = async () => {
    setError(null);
    try {
      await save.mutateAsync({ id: scale?.id, name, isActive, bands: bands as never });
      onClose();
    } catch (e) {
      setError(
        errorMessages(e)
          .map((m) => m.replace(/^[\w.]+: /, ''))
          .join(' · '),
      );
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={scale ? `Edit ${scale.name}` : 'New grading scale'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {error && <Alert>{error}</Alert>}
        <Field label="Name" htmlFor="gs-name" required>
          <Input id="gs-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <p className="text-xs text-ink-muted">
          Bands must cover 0–100% without gaps, e.g. 81–90.99 then 91–100.
        </p>
        {bands.map((b, i) => (
          <div key={i} className="grid grid-cols-[70px_90px_90px_1fr_auto] items-center gap-2">
            <Input
              value={b.gradeLabel}
              onChange={(e) => setBand(i, { gradeLabel: e.target.value })}
              aria-label={`Grade ${i + 1}`}
            />
            <Input
              type="number"
              value={b.minPercentage}
              onChange={(e) => setBand(i, { minPercentage: e.target.value })}
              aria-label={`From % ${i + 1}`}
            />
            <Input
              type="number"
              value={b.maxPercentage}
              onChange={(e) => setBand(i, { maxPercentage: e.target.value })}
              aria-label={`To % ${i + 1}`}
            />
            <Input
              value={b.remark}
              onChange={(e) => setBand(i, { remark: e.target.value })}
              aria-label={`Remark ${i + 1}`}
              placeholder="Remark"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBands((x) => x.filter((_, j) => j !== i))}
              aria-label={`Remove band ${i + 1}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            setBands((x) => [
              ...x,
              { minPercentage: '', maxPercentage: '', gradeLabel: '', remark: '' },
            ])
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add band
        </Button>
        <Checkbox label="Active" checked={isActive} onChange={(e) => setActive(e.target.checked)} />
      </div>
    </Modal>
  );
}
