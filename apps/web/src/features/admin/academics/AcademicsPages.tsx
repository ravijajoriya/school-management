import {
  PERMISSIONS,
  SUBJECT_TYPE_LABELS,
  SUBJECT_TYPES,
  type AcademicYearItem,
  type ClassStructure,
  type SectionItem,
  type SubjectItem,
  type SubjectType,
  type TeacherAssignmentItem,
} from '@school/shared';
import {
  BookOpen,
  CalendarDays,
  CircleCheck,
  Copy,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Presentation,
  Search,
  Users,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  PageSpinner,
  Select,
} from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { formatDate, todayIso } from '@/lib/format';
import {
  useActivateYear,
  useAssignRollNumbers,
  useCopyStructure,
  useCreateAssignment,
  useDeleteAssignment,
  useDeleteSection,
  useEmployeeOptions,
  useSaveSection,
  useSaveSubject,
  useSaveYear,
  useSectionOptions,
  useSetClassSubjects,
  useStructure,
  useSubjects,
  useTeacherAssignments,
  useYearSelection,
} from '../people-api';
import { YearPicker } from '../components/YearPicker';
import { useConfirm } from '@/lib/dialogs';
import { OpsPageHeader } from '@/features/operations/components/OpsParts';
import { ClassCard } from './ClassParts';
import { SubjectRow } from './SubjectParts';
import { ClassAssignmentsCard } from './AssignmentParts';

const YEAR_LOOK = {
  ACTIVE: {
    border: 'border-green-400/70',
    band: 'bg-gradient-to-b from-green-50 to-white',
    tile: 'bg-green-100 text-green-700',
    pill: 'bg-green-100 text-green-800',
  },
  DRAFT: {
    border: 'border-gray-200/80',
    band: 'bg-gradient-to-b from-blue-50/70 to-white',
    tile: 'bg-blue-50 text-blue-700',
    pill: 'bg-blue-100 text-blue-800',
  },
  CLOSED: {
    border: 'border-gray-200/80',
    band: '',
    tile: 'bg-gray-100 text-ink-muted',
    pill: 'bg-gray-100 text-ink-muted',
  },
} as const;
const YEAR_STATUS_LABEL = { DRAFT: 'Draft', ACTIVE: 'Current', CLOSED: 'Closed' } as const;

function NoYears() {
  return (
    <EmptyState
      title="No academic year yet"
      description="Create the current academic year under Academic Years first."
    />
  );
}

function useFormErrors() {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  return {
    fields,
    general,
    clear: () => {
      setFields({});
      setGeneral(null);
    },
    set: (e: unknown) => {
      const r = splitFieldErrors(e);
      setFields(r.fields);
      setGeneral(r.general[0] ?? null);
    },
  };
}

// --- Academic years ----------------------------------------------------------------------------

export function AcademicYearsPage() {
  const confirm = useConfirm();
  const { can } = useAuth();
  const { years } = useYearSelection();
  const activate = useActivateYear();
  const [editing, setEditing] = useState<AcademicYearItem | 'new' | null>(null);
  const [copying, setCopying] = useState<AcademicYearItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const manage = can(PERMISSIONS.ACADEMICS_MANAGE);

  const onActivate = async (y: AcademicYearItem) => {
    const current = years.data?.find((x) => x.isActive);
    const ok = await confirm({
      title: `Make ${y.name} the current year?`,
      message: current
        ? `${current.name} will be closed and become read-only.`
        : 'Attendance, fees and exams will use this year from now on.',
      confirmLabel: 'Make current',
    });
    if (!ok) return;
    setError(null);
    try {
      await activate.mutateAsync(y.id);
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };

  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={GraduationCap}
        title="Academic Years"
        description="One year is current at a time. Closed years stay available for history but can no longer be changed."
        actions={
          manage && (
            <Button onClick={() => setEditing('new')} className="min-w-[13rem]">
              <Plus className="h-4 w-4" aria-hidden="true" /> New academic year
            </Button>
          )
        }
      />
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {years.isLoading ? (
        <PageSpinner />
      ) : !years.data?.length ? (
        <Card>
          <EmptyState
            icon={GraduationCap}
            title="No academic years"
            description="Create the current academic year to get started."
          />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Academic years">
          {years.data.map((y) => {
            const look = YEAR_LOOK[y.isActive ? 'ACTIVE' : y.status];
            return (
              <li
                key={y.id}
                className={`overflow-hidden rounded-xl border bg-white shadow-sm shadow-gray-200/50 ${look.border}`}
              >
                <div className={`flex items-start gap-3 p-3.5 sm:p-4 ${look.band}`}>
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${look.tile}`}
                  >
                    <CalendarDays className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[20px] font-bold leading-tight text-brand-navy">
                      {y.name.replace(/-/g, ' – ')}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ${look.pill}`}
                      >
                        {y.isActive ? 'Current' : YEAR_STATUS_LABEL[y.status]}
                      </span>
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-ink-muted">
                      <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {formatDate(y.startDate)} – {formatDate(y.endDate)}
                    </p>
                  </div>
                </div>
                <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                  <div className="grid grid-cols-2 border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-3">
                      <Users className="h-6 w-6 shrink-0 text-ink-muted" aria-hidden="true" />
                      <div>
                        <p className="text-[18px] font-bold leading-tight text-brand-navy">
                          {y.sectionCount}
                        </p>
                        <p className="text-[13px] text-ink-muted">Sections</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                      <GraduationCap
                        className="h-6 w-6 shrink-0 text-ink-muted"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[18px] font-bold leading-tight text-brand-navy">
                          {y.enrolmentCount}
                        </p>
                        <p className="text-[13px] text-ink-muted">Enrolments</p>
                      </div>
                    </div>
                  </div>
                  {manage && y.status !== 'CLOSED' && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={() => setEditing(y)}>
                        <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                      </Button>
                      {y.sectionCount === 0 && (
                        <Button variant="secondary" onClick={() => setCopying(y)}>
                          <Copy className="h-4 w-4" aria-hidden="true" /> Copy structure…
                        </Button>
                      )}
                      {y.status === 'DRAFT' && (
                        <Button onClick={() => onActivate(y)} loading={activate.isPending}>
                          <CircleCheck className="h-4 w-4" aria-hidden="true" /> Make current
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <YearEditor
          item={editing === 'new' ? null : editing}
          years={years.data ?? []}
          onClose={() => setEditing(null)}
        />
      )}
      {copying && (
        <CopyStructureModal
          target={copying}
          years={years.data ?? []}
          onClose={() => setCopying(null)}
        />
      )}
    </div>
  );
}

/**
 * Start year for a new April–March session: the year after the latest existing one, or, when
 * there are none, the session that contains today.
 */
function nextSessionStart(years: AcademicYearItem[]): number {
  const latest = years.reduce((max, y) => Math.max(max, Number(y.startDate.slice(0, 4))), 0);
  if (latest) return latest + 1;
  const [year, month] = todayIso().split('-').map(Number);
  return month >= 4 ? year : year - 1;
}

function YearEditor({
  item,
  years,
  onClose,
}: {
  item: AcademicYearItem | null;
  years: AcademicYearItem[];
  onClose: () => void;
}) {
  const save = useSaveYear();
  const errs = useFormErrors();
  const [form, setForm] = useState(() => {
    const y = nextSessionStart(years);
    return {
      name: item?.name ?? `${y}-${y + 1}`,
      startDate: item?.startDate ?? `${y}-04-01`,
      endDate: item?.endDate ?? `${y + 1}-03-31`,
    };
  });
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.clear();
    try {
      await save.mutateAsync({ id: item?.id, ...form });
      onClose();
    } catch (err) {
      errs.set(err);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={item ? `Edit ${item.name}` : 'New academic year'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => submit()} loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errs.general && <Alert>{errs.general}</Alert>}
        <Field
          label="Name"
          htmlFor="y-name"
          error={errs.fields.name}
          hint="Format 2026-2027"
          required
        >
          <Input
            id="y-name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts" htmlFor="y-start" error={errs.fields.startDate} required>
            <Input
              id="y-start"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
            />
          </Field>
          <Field label="Ends" htmlFor="y-end" error={errs.fields.endDate} required>
            <Input
              id="y-end"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
            />
          </Field>
        </div>
        {!item && (
          <p className="text-xs text-ink-muted">
            New years start as upcoming (draft). Make it current when the session begins.
          </p>
        )}
      </form>
    </Modal>
  );
}

function CopyStructureModal({
  target,
  years,
  onClose,
}: {
  target: AcademicYearItem;
  years: AcademicYearItem[];
  onClose: () => void;
}) {
  const copy = useCopyStructure();
  const sources = years.filter((y) => y.id !== target.id && y.sectionCount > 0);
  const [from, setFrom] = useState(sources[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const submit = async () => {
    setError(null);
    try {
      const res = await copy.mutateAsync({ id: target.id, fromAcademicYearId: from });
      setDone(`Copied ${res.sections} sections and ${res.classSubjects} class subjects.`);
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Copy structure into ${target.name}`}
      footer={
        done ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={submit} loading={copy.isPending} disabled={!from}>
              Copy
            </Button>
          </>
        )
      }
    >
      {done ? (
        <Alert tone="success">{done}</Alert>
      ) : sources.length === 0 ? (
        <p className="text-sm text-ink-muted">No other year has sections to copy.</p>
      ) : (
        <div className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Copy sections and subjects from" htmlFor="copy-from">
            <Select id="copy-from" value={from} onChange={(e) => setFrom(e.target.value)}>
              {sources.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}
                </option>
              ))}
            </Select>
          </Field>
          <p className="text-xs text-ink-muted">
            Class teachers and teacher assignments are not copied — set them for the new year.
          </p>
        </div>
      )}
    </Modal>
  );
}

// --- Classes & sections ---------------------------------------------------------------------------

export function ClassesSectionsPage() {
  const confirm = useConfirm();
  const { can } = useAuth();
  const manage = can(PERMISSIONS.ACADEMICS_MANAGE);
  const { years, yearId, setYearId, year } = useYearSelection();
  const structure = useStructure(yearId);
  const [editing, setEditing] = useState<{
    cls: ClassStructure;
    section: SectionItem | null;
  } | null>(null);
  const [subjectsFor, setSubjectsFor] = useState<ClassStructure | null>(null);
  const del = useDeleteSection();
  const roll = useAssignRollNumbers();
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const readOnly = !manage || year?.status === 'CLOSED';
  // Classes the user has opened (all start closed).
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const isOpen = (id: string) => opened.has(id);
  const toggle = (id: string) =>
    setOpened((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const openClass = (id: string) => setOpened((prev) => new Set([...prev, id]));

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setMessage(null);
    try {
      await fn();
      setMessage({ tone: 'success', text: ok });
    } catch (e) {
      setMessage({ tone: 'error', text: errorMessages(e)[0] });
    }
  };

  if (years.isLoading) return <PageSpinner />;
  if (!years.data?.length) return <NoYears />;
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={Layers}
        title="Classes & Sections"
        description="Sections, rooms, capacity, class teachers and subjects for each class."
        actions={
          <div className="relative w-full max-w-xs">
            <CalendarDays
              className="pointer-events-none absolute left-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-ink"
              aria-hidden="true"
            />
            <YearPicker
              yearId={yearId}
              onChange={setYearId}
              years={years.data}
              className="w-full !pl-10"
            />
          </div>
        }
      />
      {year?.status === 'CLOSED' && (
        <div className="mb-3">
          <Alert tone="info">{year.name} is closed — read only.</Alert>
        </div>
      )}
      {message && (
        <div className="mb-3">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}
      {structure.isLoading ? (
        <PageSpinner />
      ) : (
        <ul className="space-y-3" aria-label="Classes">
          {structure.data?.map((c) => (
            <ClassCard
              key={c.class.id}
              cls={c}
              open={isOpen(c.class.id)}
              onToggle={() => toggle(c.class.id)}
              onSubjects={readOnly ? undefined : () => setSubjectsFor(c)}
              onAddSection={
                readOnly
                  ? undefined
                  : () => {
                      openClass(c.class.id);
                      setEditing({ cls: c, section: null });
                    }
              }
              onEditSection={readOnly ? undefined : (s) => setEditing({ cls: c, section: s })}
              onDeleteSection={
                readOnly
                  ? undefined
                  : async (s) => {
                      if (
                        await confirm({
                          title: `Delete ${c.class.name} ${s.name}?`,
                          confirmLabel: 'Delete',
                          tone: 'danger',
                        })
                      )
                        void run(() => del.mutateAsync(s.id), 'Section deleted.');
                    }
              }
              onRollNumbers={
                readOnly
                  ? undefined
                  : async (s) => {
                      if (
                        await confirm({
                          title: `Number ${s.studentCount} students of ${c.class.name} ${s.name} alphabetically?`,
                          message: `Existing roll numbers will be replaced.`,
                          confirmLabel: 'Assign roll numbers',
                        })
                      )
                        void run(
                          () => roll.mutateAsync({ sectionId: s.id, order: 'NAME' }),
                          `Roll numbers assigned for ${c.class.name} ${s.name}.`,
                        );
                    }
              }
            />
          ))}
        </ul>
      )}
      {editing && (
        <SectionEditor
          yearId={yearId}
          cls={editing.cls}
          section={editing.section}
          onClose={() => setEditing(null)}
        />
      )}
      {subjectsFor && (
        <ClassSubjectsEditor
          yearId={yearId}
          cls={subjectsFor}
          onClose={() => setSubjectsFor(null)}
        />
      )}
    </div>
  );
}

function SectionEditor({
  yearId,
  cls,
  section,
  onClose,
}: {
  yearId: string;
  cls: ClassStructure;
  section: SectionItem | null;
  onClose: () => void;
}) {
  const save = useSaveSection();
  const staff = useEmployeeOptions();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    name: section?.name ?? String.fromCharCode(65 + cls.sections.length),
    roomLabel: section?.roomLabel ?? '',
    capacity: section?.capacity ? String(section.capacity) : '',
    classTeacherId: section?.classTeacher?.id ?? '',
    isActive: section?.isActive ?? true,
  });
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.clear();
    try {
      const common = {
        name: form.name,
        roomLabel: form.roomLabel || (section ? null : undefined),
        capacity: form.capacity ? Number(form.capacity) : section ? null : undefined,
        classTeacherId: form.classTeacherId || null,
      };
      if (section) await save.mutateAsync({ id: section.id, ...common, isActive: form.isActive });
      else
        await save.mutateAsync({
          academicYearId: yearId,
          classId: cls.class.id,
          ...common,
        } as never);
      onClose();
    } catch (err) {
      errs.set(err);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={
        section ? `Edit ${cls.class.name} – ${section.name}` : `New section in ${cls.class.name}`
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => submit()} loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errs.general && <Alert>{errs.general}</Alert>}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Section name" htmlFor="s-name" error={errs.fields.name} required>
            <Input
              id="s-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Room" htmlFor="s-room">
            <Input
              id="s-room"
              value={form.roomLabel}
              onChange={(e) => setForm((f) => ({ ...f, roomLabel: e.target.value }))}
            />
          </Field>
          <Field label="Capacity" htmlFor="s-cap" error={errs.fields.capacity}>
            <Input
              id="s-cap"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
            />
          </Field>
        </div>
        <Field
          label="Class teacher"
          htmlFor="s-ct"
          error={errs.fields.classTeacherId ?? errs.fields.employeeId}
        >
          <Select
            id="s-ct"
            value={form.classTeacherId}
            onChange={(e) => setForm((f) => ({ ...f, classTeacherId: e.target.value }))}
          >
            <option value="">Not assigned</option>
            {staff.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} · {s.designation}
              </option>
            ))}
          </Select>
        </Field>
        {section && (
          <Checkbox
            label="Active"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
        )}
      </form>
    </Modal>
  );
}

function ClassSubjectsEditor({
  yearId,
  cls,
  onClose,
}: {
  yearId: string;
  cls: ClassStructure;
  onClose: () => void;
}) {
  const subjects = useSubjects();
  const setSubjects = useSetClassSubjects();
  const [selected, setSelected] = useState<Map<string, SubjectType>>(
    () => new Map(cls.subjects.map((s) => [s.subject.id, s.subjectType])),
  );
  const [error, setError] = useState<string | null>(null);
  const toggle = (id: string, on: boolean) =>
    setSelected((m) => {
      const n = new Map(m);
      if (on) n.set(id, 'CORE');
      else n.delete(id);
      return n;
    });
  const submit = async () => {
    setError(null);
    try {
      await setSubjects.mutateAsync({
        academicYearId: yearId,
        classId: cls.class.id,
        subjects: [...selected].map(([subjectId, subjectType]) => ({ subjectId, subjectType })),
      });
      onClose();
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Subjects for ${cls.class.name}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={setSubjects.isPending}>
            Save
          </Button>
        </>
      }
    >
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {!subjects.data?.length ? (
        <p className="text-sm text-ink-muted">Add subjects under Academics → Subjects first.</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {subjects.data
            .filter((s) => s.isActive || selected.has(s.id))
            .map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2">
                <Checkbox
                  label={s.name}
                  description={s.code ?? undefined}
                  checked={selected.has(s.id)}
                  onChange={(e) => toggle(s.id, e.target.checked)}
                />
                {selected.has(s.id) && (
                  <Select
                    className="max-w-[150px]"
                    value={selected.get(s.id)}
                    onChange={(e) =>
                      setSelected((m) => new Map(m).set(s.id, e.target.value as SubjectType))
                    }
                    aria-label={`${s.name} type`}
                  >
                    {SUBJECT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {SUBJECT_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </Select>
                )}
              </li>
            ))}
        </ul>
      )}
    </Modal>
  );
}

// --- Subjects ----------------------------------------------------------------------------------

export function SubjectsPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.ACADEMICS_MANAGE);
  const subjects = useSubjects();
  const save = useSaveSubject();
  const [editing, setEditing] = useState<SubjectItem | 'new' | null>(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);
  const needle = q.trim().toLowerCase();
  const list = (subjects.data ?? []).filter(
    (s) => !needle || `${s.name} ${s.code ?? ''}`.toLowerCase().includes(needle),
  );
  const toggleActive = async (s: SubjectItem) => {
    setError(null);
    try {
      await save.mutateAsync({ id: s.id, isActive: !s.isActive });
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={BookOpen}
        title="Subjects"
        description="The subject catalogue. Choose which subjects each class studies under Classes & Sections."
      />
      <div className="mb-3 flex flex-col gap-2.5 sm:mb-4 sm:flex-row sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search subjects…"
            aria-label="Search subjects"
            className="!pl-10"
          />
        </div>
        {manage && (
          <Button onClick={() => setEditing('new')} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" /> New subject
          </Button>
        )}
      </div>
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {subjects.isLoading ? (
        <PageSpinner />
      ) : !list.length ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={subjects.data?.length ? 'No subject matches your search' : 'No subjects yet'}
          />
        </Card>
      ) : (
        <ul className="space-y-2" aria-label="Subjects">
          {list.map((s) => (
            <SubjectRow
              key={s.id}
              subject={s}
              onEdit={manage ? () => setEditing(s) : undefined}
              onToggleActive={manage ? () => toggleActive(s) : undefined}
            />
          ))}
        </ul>
      )}
      {editing && (
        <SubjectEditor item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function SubjectEditor({ item, onClose }: { item: SubjectItem | null; onClose: () => void }) {
  const save = useSaveSubject();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    name: item?.name ?? '',
    code: item?.code ?? '',
    description: item?.description ?? '',
    isActive: item?.isActive ?? true,
  });
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.clear();
    try {
      await save.mutateAsync(
        item
          ? {
              id: item.id,
              name: form.name,
              code: form.code || null,
              description: form.description || null,
              isActive: form.isActive,
            }
          : { name: form.name, code: form.code, description: form.description || undefined },
      );
      onClose();
    } catch (err) {
      errs.set(err);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={item ? `Edit ${item.name}` : 'New subject'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => submit()} loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errs.general && <Alert>{errs.general}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
          <Field label="Name" htmlFor="sub-name" error={errs.fields.name} required>
            <Input
              id="sub-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Code" htmlFor="sub-code" error={errs.fields.code}>
            <Input
              id="sub-code"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
              placeholder="MATH"
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="sub-desc">
          <Input
            id="sub-desc"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </Field>
        {item && (
          <Checkbox
            label="Active"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
        )}
      </form>
    </Modal>
  );
}

// --- Teacher assignments -----------------------------------------------------------------------

export function TeacherAssignmentsPage() {
  const confirm = useConfirm();
  const { can } = useAuth();
  const { years, yearId, setYearId, year } = useYearSelection();
  const list = useTeacherAssignments(yearId);
  const del = useDeleteAssignment();
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<TeacherAssignmentItem | null>(null);
  const [q, setQ] = useState('');
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const manage = can(PERMISSIONS.ACADEMICS_MANAGE) && year?.status !== 'CLOSED';
  const needle = q.trim().toLowerCase();
  const shown = (list.data ?? []).filter(
    (a) =>
      !needle ||
      `${a.section.className} ${a.section.className}-${a.section.name} ${a.section.className} ${a.section.name} ${a.subject.name} ${a.employee.fullName} ${a.employee.employeeCode}`
        .toLowerCase()
        .includes(needle),
  );
  // Group by class, in the order the classes come (by level).
  const byClass = new Map<string, { name: string; items: TeacherAssignmentItem[] }>();
  for (const a of shown) {
    const g = byClass.get(a.section.classId) ?? { name: a.section.className, items: [] };
    g.items.push(a);
    byClass.set(a.section.classId, g);
  }
  const groups = [...byClass.entries()];
  const toggle = (id: string) =>
    setOpened((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  if (years.isLoading) return <PageSpinner />;
  if (!years.data?.length) return <NoYears />;
  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={Presentation}
        title="Teacher Assignments"
        description="Who teaches which subject in which section. Teachers only see the classes assigned to them (plus their class-teacher section)."
      />
      <div className="mb-3 grid gap-2.5 sm:mb-4 sm:grid-cols-[minmax(0,18rem)_1fr_auto] sm:gap-3">
        <div className="relative">
          <CalendarDays
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <YearPicker
            yearId={yearId}
            onChange={setYearId}
            years={years.data}
            className="w-full !pl-10"
          />
        </div>
        <div className="relative order-3 sm:order-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Class, subject or teacher"
            aria-label="Search by class, section, subject or teacher"
            className="!pl-10"
          />
        </div>
        {manage && (
          <Button onClick={() => setAdding(true)} className="order-2 w-full sm:order-3 sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" /> Assign teacher
          </Button>
        )}
      </div>
      {list.isLoading ? (
        <PageSpinner />
      ) : !groups.length ? (
        <Card>
          <EmptyState
            icon={Presentation}
            title={list.data?.length ? 'No assignment matches your search' : 'No assignments yet'}
          />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Classes">
          {groups.map(([classId, g]) => (
            <ClassAssignmentsCard
              key={classId}
              className={g.name}
              assignments={g.items}
              open={Boolean(needle) || opened.has(classId)}
              onToggle={() => toggle(classId)}
              onEdit={manage ? setChanging : undefined}
              onRemove={
                manage
                  ? async (a) => {
                      if (
                        await confirm({
                          title: 'Remove this assignment?',
                          message: `${a.employee.fullName} will no longer teach ${a.subject.name} in ${a.section.className} – ${a.section.name}.`,
                          confirmLabel: 'Remove',
                          tone: 'danger',
                        })
                      )
                        void del.mutate(a.id);
                    }
                  : undefined
              }
            />
          ))}
        </ul>
      )}
      {adding && <AssignmentEditor yearId={yearId} onClose={() => setAdding(false)} />}
      {changing && (
        <AssignmentEditor yearId={yearId} item={changing} onClose={() => setChanging(null)} />
      )}
    </div>
  );
}

function AssignmentEditor({
  yearId,
  item,
  onClose,
}: {
  yearId: string;
  /** Changing the teacher of this assignment (section and subject stay). */
  item?: TeacherAssignmentItem;
  onClose: () => void;
}) {
  const staff = useEmployeeOptions();
  const sections = useSectionOptions(yearId);
  const create = useCreateAssignment();
  const remove = useDeleteAssignment();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    employeeId: item?.employee.id ?? '',
    sectionId: item?.section.id ?? '',
    classSubjectId: item?.classSubjectId ?? '',
  });
  const section = sections.options.find((s) => s.id === form.sectionId);
  const classSubjects = sections.data?.find((c) => c.class.id === section?.classId)?.subjects ?? [];
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.clear();
    try {
      if (item && form.employeeId === item.employee.id) return onClose();
      // There is no "update": add the new teacher, then remove the old assignment.
      await create.mutateAsync({ academicYearId: yearId, ...form });
      if (item) await remove.mutateAsync(item.id);
      onClose();
    } catch (err) {
      errs.set(err);
    }
  };
  const row = (label: string, id: string, error: string | undefined, children: ReactNode) => (
    <Field label={label} htmlFor={id} error={error} required>
      {children}
    </Field>
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={item ? 'Change teacher' : 'Assign a teacher'}
      description={
        item
          ? `${item.subject.name} in ${item.section.className} – ${item.section.name}`
          : undefined
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => submit()}
            loading={create.isPending || remove.isPending}
            disabled={!form.employeeId || !form.classSubjectId}
          >
            {item ? 'Save' : 'Assign'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errs.general && <Alert>{errs.general}</Alert>}
        {row(
          'Teacher',
          'ta-emp',
          errs.fields.employeeId,
          <Select
            id="ta-emp"
            value={form.employeeId}
            onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
          >
            <option value="">Select teacher</option>
            {staff.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} · {s.designation}
              </option>
            ))}
          </Select>,
        )}
        {row(
          'Section',
          'ta-sec',
          errs.fields.sectionId,
          <Select
            id="ta-sec"
            value={form.sectionId}
            disabled={Boolean(item)}
            onChange={(e) =>
              setForm((f) => ({ ...f, sectionId: e.target.value, classSubjectId: '' }))
            }
          >
            <option value="">Select section</option>
            {sections.options.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>,
        )}
        {row(
          'Subject',
          'ta-sub',
          errs.fields.classSubjectId,
          <Select
            id="ta-sub"
            value={form.classSubjectId}
            disabled={!section || Boolean(item)}
            onChange={(e) => setForm((f) => ({ ...f, classSubjectId: e.target.value }))}
          >
            <option value="">
              {section
                ? classSubjects.length
                  ? 'Select subject'
                  : 'No subjects set for this class'
                : 'Choose a section first'}
            </option>
            {classSubjects.map((cs) => (
              <option key={cs.id} value={cs.id}>
                {cs.subject.name}
              </option>
            ))}
          </Select>,
        )}
      </form>
    </Modal>
  );
}
