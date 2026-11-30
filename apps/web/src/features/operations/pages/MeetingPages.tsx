import {
  MEETING_STATUS_LABELS,
  PERMISSIONS,
  type MeetingItem,
  type MeetingStatus,
  type RosterItem,
  type StudentListItem,
} from '@school/shared';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarCheck,
  CalendarDays,
  CircleCheck,
  CircleX,
  Clock,
  FileText,
  MapPin,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  UserRound,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { RowMenuItem } from '@/components/common/ListParts';
import { DateBox } from '@/features/fees/components/PaymentParts';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageSpinner,
  Pagination,
  Select,
  Textarea,
} from '@/components/ui';
import { useEmployeeOptions } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { apiClient, errorMessages } from '@/lib/api-client';
import { useConfirm } from '@/lib/dialogs';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { formatDateTime, fromLocalInput, todayIso } from '@/lib/format';
import { MeetingCard } from '../components/MeetingParts';
import { FieldIcon } from '../components/VehicleParts';
import { OpsPageHeader, StudentFinder } from '../components/OpsParts';
import { useFormErrors } from '../ops-utils';
import { useCreateMeeting, useMeetings, useUpdateMeeting } from '../operations-api';
import { usePagination } from '@/lib/use-pagination';

/**
 * Parent–teacher meetings. The office sees and schedules every meeting (admin portal);
 * a teacher sees and schedules only their own, for students of their classes (teacher portal).
 */
const TABS: { value: MeetingStatus | ''; label: string; icon: typeof CalendarDays }[] = [
  { value: '', label: 'All', icon: CalendarDays },
  { value: 'SCHEDULED', label: MEETING_STATUS_LABELS.SCHEDULED, icon: CalendarCheck },
  { value: 'COMPLETED', label: MEETING_STATUS_LABELS.COMPLETED, icon: CircleCheck },
  { value: 'CANCELLED', label: MEETING_STATUS_LABELS.CANCELLED, icon: CircleX },
];

export function MeetingsPage({ teacherMode = false }: { teacherMode?: boolean }) {
  const { can } = useAuth();
  const confirm = useConfirm();
  const canCreate = teacherMode ? can(PERMISSIONS.MEETINGS_OWN) : can(PERMISSIONS.MEETINGS_MANAGE);
  const canUpdate = teacherMode || can(PERMISSIONS.MEETINGS_MANAGE);
  const [status, setStatus] = useState<MeetingStatus | ''>('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debounced = useDebouncedValue(search);
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const list = useMeetings({
    status: status || undefined,
    search: debounced || undefined,
    from: from || undefined,
    to: to || undefined,
    page,
    pageSize,
  });
  const update = useUpdateMeeting();
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState<MeetingItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dated = Boolean(from || to);
  const cancel = async (m: MeetingItem) => {
    const ok = await confirm({
      title: 'Cancel this meeting?',
      message: `The meeting with ${m.guardian?.fullName ?? 'the parent'} about ${m.student.fullName} on ${formatDateTime(m.meetingAt)} will be marked as cancelled.`,
      confirmLabel: 'Cancel meeting',
      cancelLabel: 'Keep it',
      tone: 'danger',
    });
    if (!ok) return;
    setError(null);
    try {
      await update.mutateAsync({ id: m.id, status: 'CANCELLED' });
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  const menuFor = (m: MeetingItem): RowMenuItem[] => [
    ...(canUpdate && m.status === 'SCHEDULED'
      ? [
          { label: 'Mark as held', icon: CircleCheck, onSelect: () => setUpdating(m) },
          { label: 'Cancel meeting', icon: CircleX, onSelect: () => cancel(m), danger: true },
        ]
      : []),
    ...(m.guardian ? [{ label: 'Call parent', icon: Phone, href: `tel:${m.guardian.phone}` }] : []),
  ];
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={Users}
        title={teacherMode ? 'My parent meetings' : 'Parent–teacher meetings'}
        description={
          teacherMode
            ? 'Meetings with parents of students in your classes.'
            : 'Every scheduled and past parent–teacher meeting.'
        }
        actions={
          canCreate && (
            <Button onClick={() => setCreating(true)} className="min-w-[11rem]">
              <Plus className="h-4 w-4" aria-hidden="true" /> Schedule meeting
            </Button>
          )
        }
      />
      <nav
        aria-label="Meeting status"
        className="mb-3 flex overflow-x-auto rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-200 sm:mb-4 sm:inline-flex sm:gap-1"
      >
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={status === t.value}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
            className={`inline-flex flex-auto shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1.5 py-2 text-[12.5px] font-medium transition-colors sm:flex-none sm:gap-1.5 sm:px-4 sm:text-sm ${
              status === t.value
                ? 'bg-brand-navy text-white shadow-sm'
                : 'text-ink hover:bg-brand-gold-light hover:text-brand-navy'
            }`}
          >
            <t.icon className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </nav>
      <Card className="mb-3 p-3 sm:mb-4 sm:p-4">
        <div className="flex gap-2 sm:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Student, parent or teacher"
              aria-label="Search by student, parent or teacher"
              className="!pl-10"
            />
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="mt-dates"
            aria-label="Filter by date"
            className={`relative flex h-[42px] w-11 shrink-0 items-center justify-center rounded-lg border bg-white text-ink transition-colors hover:border-brand-navy/40 ${filtersOpen ? 'border-brand-navy' : 'border-gray-300'}`}
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            {dated && (
              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-gold"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
        {filtersOpen && (
          <div id="mt-dates" className="mt-3 grid grid-cols-2 gap-2 sm:max-w-md sm:gap-3">
            <DateBox
              label="From"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              aria-label="From"
            />
            <DateBox
              label="To"
              value={to}
              min={from || undefined}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              aria-label="To"
            />
            {dated && (
              <button
                type="button"
                onClick={() => {
                  setFrom('');
                  setTo('');
                  setPage(1);
                }}
                className="col-span-2 justify-self-start text-[13px] font-medium text-blue-700 hover:underline"
              >
                Clear dates
              </button>
            )}
          </div>
        )}
      </Card>
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {list.isLoading ? (
        <PageSpinner />
      ) : !list.data?.items.length ? (
        <Card>
          <EmptyState icon={CalendarDays} title="No meetings" />
        </Card>
      ) : (
        <>
          <ul className="space-y-3" aria-label="Meetings">
            {list.data.items.map((m) => (
              <MeetingCard
                key={m.id}
                meeting={m}
                showTeacher={!teacherMode}
                onUpdate={canUpdate ? () => setUpdating(m) : undefined}
                menu={menuFor(m)}
              />
            ))}
          </ul>
          <Card className="mt-3 sm:mt-4">
            <Pagination
              className="py-3.5"
              page={list.data.page}
              totalPages={list.data.totalPages}
              total={list.data.total}
              onChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
          </Card>
        </>
      )}
      {creating && <ScheduleModal teacherMode={teacherMode} onClose={() => setCreating(false)} />}
      {updating && <UpdateMeetingModal meeting={updating} onClose={() => setUpdating(null)} />}
    </div>
  );
}

export const TeacherMeetingsPage = () => <MeetingsPage teacherMode />;

/** Students of the teacher's sections (via the existing "My classes" endpoints). */
function useMyStudents(enabled: boolean) {
  return useQuery({
    queryKey: ['meetings', 'my-students'],
    enabled,
    queryFn: async () => {
      const sections = (
        await apiClient.get<{ sectionId: string; className: string; sectionName: string }[]>(
          '/teacher/sections',
        )
      ).data;
      const rosters = await Promise.all(
        sections.map(async (s) => ({
          section: s,
          students: (await apiClient.get<RosterItem[]>(`/teacher/sections/${s.sectionId}/students`))
            .data,
        })),
      );
      return rosters;
    },
  });
}

const pickerInput =
  'relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0';

function ScheduleModal({ teacherMode, onClose }: { teacherMode: boolean; onClose: () => void }) {
  const create = useCreateMeeting();
  const staff = useEmployeeOptions();
  const mine = useMyStudents(teacherMode);
  const errs = useFormErrors();
  const [student, setStudent] = useState<StudentListItem | null>(null);
  const [form, setForm] = useState({
    enrolmentId: '',
    teacherEmployeeId: '',
    date: '',
    time: '',
    venue: '',
    purpose: '',
  });
  const [today] = useState(todayIso);
  const icon = (I: typeof CalendarDays) => <I className="h-5 w-5" aria-hidden="true" />;
  const submit = async () => {
    errs.reset();
    const enrolmentId = teacherMode ? form.enrolmentId : (student?.enrolment?.id ?? '');
    const local = form.date && form.time ? `${form.date}T${form.time}` : '';
    // Say what's missing in plain words before asking the server.
    const missing = [
      !enrolmentId && 'enrolmentId: Choose the student',
      !teacherMode && !form.teacherEmployeeId && 'teacherEmployeeId: Choose the teacher',
      !local && 'meetingAt: Choose the date and time',
    ].filter(Boolean);
    if (missing.length) {
      errs.capture({ response: { data: { message: missing } } });
      return;
    }
    try {
      await create.mutateAsync({
        enrolmentId,
        teacherEmployeeId: teacherMode ? undefined : form.teacherEmployeeId,
        meetingAt: fromLocalInput(local) ?? '',
        venue: form.venue,
        purpose: form.purpose,
      });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      icon={CalendarDays}
      tone="blue"
      onClose={onClose}
      title="Schedule parent–teacher meeting"
      description="Create a new parent–teacher meeting."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={submit} loading={create.isPending} className="flex-[1.6] sm:flex-none">
            <CalendarDays className="h-4 w-4" aria-hidden="true" /> Schedule meeting
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        {teacherMode ? (
          <Field label="Student" htmlFor="ms-student" error={errs.fields.enrolmentId} required>
            <FieldIcon lead={icon(UserRound)}>
              <Select
                id="ms-student"
                value={form.enrolmentId}
                onChange={(e) => setForm({ ...form, enrolmentId: e.target.value })}
                className={`!pl-10 [&>optgroup]:text-ink ${form.enrolmentId ? '' : 'text-ink-muted'}`}
              >
                <option value="">Choose student</option>
                {mine.data?.map((r) => (
                  <optgroup
                    key={r.section.sectionId}
                    label={`${r.section.className} – ${r.section.sectionName}`}
                  >
                    {r.students.map((s) => (
                      <option key={s.enrolmentId} value={s.enrolmentId}>
                        {s.fullName}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </FieldIcon>
          </Field>
        ) : (
          <>
            <StudentFinder
              id="ms-student"
              value={student}
              onChange={setStudent}
              error={errs.fields.enrolmentId}
              required
              placeholder="Name, admission no. or phone"
            />
            <Field
              label="Teacher"
              htmlFor="ms-teacher"
              error={errs.fields.teacherEmployeeId}
              required
            >
              <FieldIcon lead={icon(UserRound)}>
                <Select
                  id="ms-teacher"
                  value={form.teacherEmployeeId}
                  onChange={(e) => setForm({ ...form, teacherEmployeeId: e.target.value })}
                  className={`!pl-10 [&>option]:text-ink ${form.teacherEmployeeId ? '' : 'text-ink-muted'}`}
                >
                  <option value="">Choose teacher</option>
                  {staff.data?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.designation})
                    </option>
                  ))}
                </Select>
              </FieldIcon>
            </Field>
          </>
        )}
        <fieldset>
          <legend className="mb-1 text-sm font-medium text-ink">
            Date &amp; time<span className="text-red-600"> *</span>
          </legend>
          <div
            className={`grid grid-cols-2 divide-x rounded-md border bg-white focus-within:border-brand-navy focus-within:ring-2 focus-within:ring-brand-gold/40 ${errs.fields.meetingAt ? 'divide-red-300 border-red-500' : 'divide-gray-200 border-gray-300'}`}
          >
            <label className="relative flex min-w-0 items-center gap-2.5 px-3">
              <CalendarDays className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <input
                type="date"
                aria-label="Meeting date"
                min={today}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className={`block w-full min-w-0 border-0 bg-transparent px-0 py-2 text-base text-ink focus:outline-none focus:ring-0 sm:text-sm ${form.date ? '' : 'text-ink-muted'} ${pickerInput}`}
              />
            </label>
            <label className="relative flex min-w-0 items-center gap-2.5 px-3">
              <Clock className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <input
                type="time"
                aria-label="Meeting time"
                step={300}
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className={`block w-full min-w-0 border-0 bg-transparent px-0 py-2 text-base text-ink focus:outline-none focus:ring-0 sm:text-sm ${form.time ? '' : 'text-ink-muted'} ${pickerInput}`}
              />
            </label>
          </div>
          {errs.fields.meetingAt && (
            <p className="mt-1 text-xs text-red-600" role="alert">
              {errs.fields.meetingAt}
            </p>
          )}
        </fieldset>
        <Field label="Venue" htmlFor="ms-venue">
          <FieldIcon lead={icon(MapPin)}>
            <Input
              id="ms-venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Classroom / staff room"
              className="!pl-10"
            />
          </FieldIcon>
        </Field>
        <Field label="Purpose" htmlFor="ms-purpose" error={errs.fields.purpose}>
          <div className="relative">
            <FileText
              className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-ink"
              aria-hidden="true"
            />
            <Textarea
              id="ms-purpose"
              rows={3}
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="Meeting purpose (e.g. academic progress, attendance)"
              className="!pl-10"
            />
          </div>
        </Field>
      </div>
    </Modal>
  );
}

function UpdateMeetingModal({ meeting, onClose }: { meeting: MeetingItem; onClose: () => void }) {
  const update = useUpdateMeeting();
  const errs = useFormErrors();
  const [notes, setNotes] = useState(meeting.notes ?? '');
  const scheduled = meeting.status === 'SCHEDULED';
  const act = async (status?: MeetingStatus) => {
    errs.reset();
    try {
      await update.mutateAsync({ id: meeting.id, status, notes: notes || null });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Meeting with ${meeting.guardian?.fullName ?? 'parent'} — ${meeting.student.fullName}`}
      footer={
        scheduled ? (
          <>
            <Button variant="danger" onClick={() => act('CANCELLED')} loading={update.isPending}>
              Cancel meeting
            </Button>
            <Button onClick={() => act('COMPLETED')} loading={update.isPending}>
              Mark as held
            </Button>
          </>
        ) : (
          <Button onClick={() => act()} loading={update.isPending}>
            Save notes
          </Button>
        )
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <p className="text-sm text-ink-muted">
          {formatDateTime(meeting.meetingAt)}
          {meeting.venue && ` · ${meeting.venue}`}
        </p>
        <Field
          label="What was discussed / agreed"
          htmlFor="mu-notes"
          error={errs.fields.notes}
          hint={scheduled ? 'Required to mark the meeting as held' : undefined}
        >
          <textarea
            id="mu-notes"
            rows={5}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
