import { zodResolver } from '@hookform/resolvers/zod';
import {
  CONTACT_MESSAGE_STATUSES,
  ENQUIRY_SOURCE_LABELS,
  ENQUIRY_SOURCES,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUSES,
  PERMISSIONS,
  createEnquirySchema,
  type ContactMessageItem,
  type ContactMessageStatus,
  type CreateEnquiryInput,
  type EnquiryDetail,
  type EnquiryStatus,
} from '@school/shared';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Check,
  Filter,
  GraduationCap,
  Clock,
  History,
  Mail,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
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
} from '@/components/ui';
import { ChecklistIllustration, HeroCard } from '@/components/common/HeroCard';
import { IconSelect, SearchBox } from '@/components/common/ListParts';
import { PermissionGate } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { formatDateTime, fromLocalInput } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { useMediaQuery } from '@/lib/use-media-query';
import {
  useAddFollowUp,
  useClasses,
  useContactMessages,
  useCreateEnquiry,
  useEnquiry,
  useEnquiryAssignees,
  useEnquiries,
  useEnquirySummary,
  useUpdateContactMessage,
  useUpdateEnquiry,
} from '../cms-api';
import { ConvertEnquiryModal } from '../students/ConvertEnquiryModal';
import { ContactMessagesHero, MessageCard, MSG_CARD, MSG_NEXT_BUTTON } from './ContactMessageParts';
import {
  EnquiryDetailsCard,
  EnquiryHero,
  SectionBadge,
  SectionCard,
  SoftPillButton,
  VIOLET_BUTTON,
  VIOLET_FOCUS,
} from './EnquiryDetailParts';
import { EnquiryCard, EnquiryCounts } from './EnquiryParts';
import { usePagination } from '@/lib/use-pagination';

const textarea =
  'block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-gold/40';

// --- Queue ------------------------------------------------------------------------------------

export function EnquiriesPage() {
  const navigate = useNavigate();
  const classes = useClasses();
  const summary = useEnquirySummary();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<EnquiryStatus | ''>('');
  const [classSoughtId, setClassSoughtId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const [adding, setAdding] = useState(false);
  const debounced = useDebouncedValue(search);
  const list = useEnquiries({
    search: debounced,
    status: status || undefined,
    classSoughtId,
    assignedTo: (assignedTo || undefined) as 'me' | 'unassigned' | undefined,
    page,
    pageSize,
  });
  const resetPage =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      setPage(1);
    };
  const filtering = !!(status || classSoughtId || assignedTo);
  // Phones fit the three filters side by side only with short "no filter" labels.
  const wide = useMediaQuery('(min-width: 640px)');

  return (
    <div className="max-w-5xl">
      <HeroCard
        icon={GraduationCap}
        title="Admission Enquiries"
        description="Enquiries from the website form and those recorded by staff."
        illustration={<ChecklistIllustration />}
      />
      {summary.data && (
        <EnquiryCounts summary={summary.data} active={status} onPick={resetPage(setStatus)} />
      )}
      <PermissionGate permissions={[PERMISSIONS.ENQUIRIES_MANAGE]}>
        <div className="mb-3 flex justify-center sm:mb-4 sm:justify-end">
          <Button onClick={() => setAdding(true)} className="w-full px-5 sm:w-auto">
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" /> Record walk-in / phone enquiry
          </Button>
        </div>
      </PermissionGate>

      <Card className="mb-3 p-3 sm:mb-4 sm:p-4">
        <div className="flex gap-2 sm:gap-3">
          <SearchBox
            className="min-w-0 flex-1"
            placeholder={wide ? 'Search name, phone, reference' : 'Name, phone, reference'}
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            aria-label="Search enquiries"
          />
          <button
            type="button"
            onClick={() => setShowFilters((o) => !o)}
            aria-expanded={showFilters}
            aria-controls="enquiry-filters"
            aria-label="Filters"
            className={`relative flex h-[42px] w-11 shrink-0 items-center justify-center rounded-lg border bg-white text-ink transition-colors hover:border-brand-navy/40 hover:text-brand-navy sm:h-[38px] ${showFilters ? 'border-brand-navy/40' : 'border-gray-300'}`}
          >
            <Filter className="h-5 w-5" aria-hidden="true" />
            {filtering && !showFilters && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-gold">
                <span className="sr-only">(filters on)</span>
              </span>
            )}
          </button>
        </div>
        <div
          id="enquiry-filters"
          hidden={!showFilters}
          className="mt-2.5 grid grid-cols-3 gap-2 sm:mt-3 sm:grid-cols-3 sm:gap-3"
        >
          <IconSelect
            value={status}
            onChange={(e) => resetPage(setStatus)(e.target.value as EnquiryStatus | '')}
            aria-label="Filter by status"
          >
            <option value="">{wide ? 'All statuses' : 'Status'}</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ENQUIRY_STATUS_LABELS[s]}
              </option>
            ))}
          </IconSelect>
          <IconSelect
            value={classSoughtId}
            onChange={(e) => resetPage(setClassSoughtId)(e.target.value)}
            aria-label="Filter by class"
          >
            <option value="">{wide ? 'All classes' : 'Class'}</option>
            {classes.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </IconSelect>
          <IconSelect
            value={assignedTo}
            onChange={(e) => resetPage(setAssignedTo)(e.target.value)}
            aria-label="Filter by assignee"
          >
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="unassigned">Unassigned</option>
          </IconSelect>
        </div>
      </Card>

      {list.isLoading ? (
        <PageSpinner />
      ) : list.isError ? (
        <Alert>{errorMessages(list.error)[0]}</Alert>
      ) : !list.data?.items.length ? (
        <Card>
          <EmptyState icon={GraduationCap} title="No enquiries found" />
        </Card>
      ) : (
        <ul className="space-y-2.5" aria-label="Enquiries">
          {list.data.items.map((e) => (
            <EnquiryCard key={e.id} item={e} />
          ))}
        </ul>
      )}
      {list.data && list.data.total > 0 && (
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
      )}
      {adding && (
        <NewEnquiryModal
          onClose={() => setAdding(false)}
          onCreated={(id) => navigate(`/admin/enquiries/${id}`)}
        />
      )}
    </div>
  );
}

function NewEnquiryModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const classes = useClasses();
  const create = useCreateEnquiry();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<CreateEnquiryInput>({
    resolver: zodResolver(createEnquirySchema),
    defaultValues: {
      guardianName: '',
      phone: '',
      email: '',
      studentName: '',
      classSoughtId: '',
      message: '',
      source: 'WALK_IN',
    },
  });
  const { errors } = formState;
  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const res = await create.mutateAsync(values);
      onCreated(res.id);
    } catch (error) {
      const { fields, general } = splitFieldErrors(error);
      Object.entries(fields).forEach(([k, message]) =>
        setError(k as keyof CreateEnquiryInput, { message }),
      );
      setServerError(general[0] ?? null);
    }
  });
  return (
    <Modal
      open
      onClose={onClose}
      title="Record an enquiry"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSubmit} loading={formState.isSubmitting}>
            Save enquiry
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert>{serverError}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Parent's name" htmlFor="ne-g" error={errors.guardianName?.message} required>
            <Input id="ne-g" {...register('guardianName')} invalid={!!errors.guardianName} />
          </Field>
          <Field label="Phone" htmlFor="ne-p" error={errors.phone?.message} required>
            <Input id="ne-p" type="tel" {...register('phone')} invalid={!!errors.phone} />
          </Field>
          <Field label="Child's name" htmlFor="ne-s" error={errors.studentName?.message} required>
            <Input id="ne-s" {...register('studentName')} invalid={!!errors.studentName} />
          </Field>
          <Field label="Class" htmlFor="ne-c" error={errors.classSoughtId?.message} required>
            <Select id="ne-c" {...register('classSoughtId')} invalid={!!errors.classSoughtId}>
              <option value="">Select class</option>
              {classes.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Email" htmlFor="ne-e" error={errors.email?.message}>
            <Input id="ne-e" type="email" {...register('email')} invalid={!!errors.email} />
          </Field>
          <Field label="Source" htmlFor="ne-src">
            <Select id="ne-src" {...register('source')}>
              {ENQUIRY_SOURCES.filter((s) => s !== 'WEBSITE').map((s) => (
                <option key={s} value={s}>
                  {ENQUIRY_SOURCE_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Notes" htmlFor="ne-m">
          <textarea id="ne-m" rows={3} className={textarea} {...register('message')} />
        </Field>
      </form>
    </Modal>
  );
}

// --- Detail --------------------------------------------------------------------------------------

export function EnquiryDetailPage() {
  const { id = '' } = useParams();
  const enquiry = useEnquiry(id);
  if (enquiry.isLoading) return <PageSpinner />;
  if (enquiry.isError || !enquiry.data) return <Alert>{errorMessages(enquiry.error)[0]}</Alert>;
  return <EnquiryDetailView enquiry={enquiry.data} />;
}

const HISTORY_LABELS: Record<string, string> = {
  'enquiry.submitted': 'Submitted on the website',
  'enquiry.created': 'Recorded by staff',
  'enquiry.updated': 'Updated',
  'enquiry.follow_up_added': 'Follow-up added',
  'enquiry.converted': 'Converted to a student record',
};

function describeChange(before: unknown, after: unknown): string {
  const b = (before ?? {}) as Record<string, unknown>;
  const a = (after ?? {}) as Record<string, unknown>;
  const parts: string[] = [];
  if (a.status && a.status !== b.status) {
    parts.push(`status → ${ENQUIRY_STATUS_LABELS[a.status as EnquiryStatus] ?? String(a.status)}`);
  }
  if ('assignedTo' in a && a.assignedTo !== b.assignedTo)
    parts.push(`assigned → ${(a.assignedTo as string) ?? 'nobody'}`);
  return parts.join(', ');
}

const OUTCOMES = [
  'Called parent',
  'Visit booked',
  'No answer',
  'Call back later',
  'Details shared',
  'Not interested',
] as const;
const OTHER_OUTCOME = '__other';
const EMPTY_FOLLOW_UP = { notes: '', outcome: '', other: '', status: '', nextFollowUpAt: '' };

function EnquiryDetailView({ enquiry }: { enquiry: EnquiryDetail }) {
  const { can } = useAuth();
  const canManage = can(PERMISSIONS.ENQUIRIES_MANAGE);
  const canConvert = canManage && can(PERMISSIONS.STUDENTS_MANAGE);
  const navigate = useNavigate();
  const [converting, setConverting] = useState(false);
  const assignees = useEnquiryAssignees();
  const update = useUpdateEnquiry(enquiry.id);
  const addFollowUp = useAddFollowUp(enquiry.id);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FOLLOW_UP);
  // Phones start with only the follow-up form open; wide screens show everything.
  const wide = useMediaQuery('(min-width: 1024px)');
  const [open, setOpen] = useState(() => ({
    add: true,
    followUps: wide,
    assignment: wide,
    history: wide,
  }));
  const toggle = (k: keyof typeof open) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const change = async (input: Parameters<typeof update.mutateAsync>[0]) => {
    setError(null);
    try {
      await update.mutateAsync(input);
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };

  const submitFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const outcome = form.outcome === OTHER_OUTCOME ? form.other.trim() : form.outcome;
    try {
      await addFollowUp.mutateAsync({
        notes: form.notes,
        outcome: outcome || undefined,
        status: (form.status || undefined) as EnquiryStatus | undefined,
        nextFollowUpAt: fromLocalInput(form.nextFollowUpAt),
      });
      setForm(EMPTY_FOLLOW_UP);
      setOpen((o) => ({ ...o, followUps: true }));
    } catch (err) {
      setError(
        errorMessages(err)
          .map((m) => m.replace(/^\w+: /, ''))
          .join(' '),
      );
    }
  };

  const followUpsCard = (
    <SectionCard
      id="enquiry-follow-ups"
      icon={Clock}
      title={`Follow-ups (${enquiry.followUps.length})`}
      open={open.followUps}
      onToggle={() => toggle('followUps')}
    >
      {enquiry.followUps.length === 0 ? (
        <p className="text-sm text-ink-muted">No follow-ups yet.</p>
      ) : (
        <ol className="space-y-4">
          {enquiry.followUps.map((f) => (
            <li key={f.id} className="border-l-2 border-violet-300 pl-3.5">
              <p className="text-[12.5px] text-ink-muted">
                {formatDateTime(f.followUpAt)} · {f.user.fullName}
              </p>
              {f.outcome && (
                <p className="mt-1 inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-violet-800">
                  {f.outcome}
                </p>
              )}
              {f.notes && <p className="mt-1 whitespace-pre-line text-sm text-ink">{f.notes}</p>}
              {f.nextFollowUpAt && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] text-violet-700">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Next follow-up: {formatDateTime(f.nextFollowUpAt)}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  );

  return (
    <div className={`max-w-5xl ${VIOLET_FOCUS}`}>
      <Link
        to="/admin/enquiries"
        className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[15px] text-indigo-950 shadow-sm shadow-violet-200/50 ring-1 ring-violet-100 hover:text-violet-700 sm:mb-4"
      >
        <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" /> All enquiries
      </Link>
      <EnquiryHero enquiry={enquiry} />
      {!enquiry.convertedStudent && canConvert && (
        <div className="mb-3 flex justify-center sm:mb-4 sm:justify-end">
          <SoftPillButton
            icon={GraduationCap}
            onClick={() => setConverting(true)}
            className="min-w-[16rem] sm:min-w-0"
          >
            Convert to student
          </SoftPillButton>
        </div>
      )}
      {enquiry.convertedStudent && (
        <div className="mb-3 sm:mb-4">
          <Alert tone="success">
            Admitted as{' '}
            <Link
              to={`/admin/students/${enquiry.convertedStudent.id}`}
              className="font-medium underline"
            >
              {enquiry.convertedStudent.fullName} ({enquiry.convertedStudent.admissionNumber})
            </Link>
            .
          </Alert>
        </div>
      )}
      {converting && (
        <ConvertEnquiryModal
          enquiry={enquiry}
          onClose={() => setConverting(false)}
          onConverted={(studentId) => navigate(`/admin/students/${studentId}`)}
        />
      )}
      {error && (
        <div className="mb-3 sm:mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-3 sm:space-y-4">
          <EnquiryDetailsCard enquiry={enquiry} />

          {canManage && (
            <SectionCard
              id="enquiry-add-follow-up"
              icon={CalendarCheck}
              title="Add follow-up"
              open={open.add}
              onToggle={() => toggle('add')}
            >
              <form onSubmit={submitFollowUp} className="space-y-3">
                <Field label="What happened?" htmlFor="fu-notes" required>
                  <textarea
                    id="fu-notes"
                    rows={2}
                    className={`${textarea} text-base placeholder:italic sm:text-sm`}
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="e.g. Called the parent, campus visit booked for Saturday 10 AM"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  <Field label="Outcome" htmlFor="fu-out">
                    <Select
                      id="fu-out"
                      value={form.outcome}
                      onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))}
                    >
                      <option value="">Choose…</option>
                      {OUTCOMES.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                      <option value={OTHER_OUTCOME}>Other…</option>
                    </Select>
                  </Field>
                  <Field label="Change status to" htmlFor="fu-status">
                    <Select
                      id="fu-status"
                      value={form.status}
                      onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    >
                      <option value="">Keep “{ENQUIRY_STATUS_LABELS[enquiry.status]}”</option>
                      {ENQUIRY_STATUSES.filter((s) => s !== enquiry.status).map((s) => (
                        <option key={s} value={s}>
                          {ENQUIRY_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {form.outcome === OTHER_OUTCOME && (
                    <div className="col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2">
                      <Field label="Other outcome" htmlFor="fu-other">
                        <Input
                          id="fu-other"
                          maxLength={60}
                          value={form.other}
                          onChange={(e) => setForm((f) => ({ ...f, other: e.target.value }))}
                          placeholder="e.g. Asked for fee details"
                        />
                      </Field>
                    </div>
                  )}
                  <div className="col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
                    <Field label="Next follow-up" htmlFor="fu-next">
                      <div className="relative">
                        <CalendarDays
                          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
                          aria-hidden="true"
                        />
                        <Input
                          id="fu-next"
                          type="datetime-local"
                          className="!pl-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                          value={form.nextFollowUpAt}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, nextFollowUpAt: e.target.value }))
                          }
                        />
                      </div>
                    </Field>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    loading={addFollowUp.isPending}
                    disabled={!form.notes.trim()}
                    className={`w-full !rounded-lg !py-2.5 text-[15px] !font-semibold sm:w-auto sm:px-6 ${VIOLET_BUTTON}`}
                  >
                    <Check className="h-[18px] w-[18px]" aria-hidden="true" /> Save follow-up
                  </Button>
                </div>
              </form>
            </SectionCard>
          )}

          {followUpsCard}
        </div>

        <div className="space-y-3 sm:space-y-4">
          <SectionCard
            id="enquiry-assignment"
            icon={Users}
            title="Assignment"
            badge={<SectionBadge>{enquiry.assignedTo?.fullName ?? 'Unassigned'}</SectionBadge>}
            open={open.assignment}
            onToggle={() => toggle('assignment')}
          >
            <div className="space-y-3">
              <Field label="Assigned to" htmlFor="d-assignee">
                <Select
                  id="d-assignee"
                  value={enquiry.assignedTo?.id ?? ''}
                  disabled={!canManage || update.isPending}
                  onChange={(e) => change({ assignedToId: e.target.value || null })}
                >
                  <option value="">Unassigned</option>
                  {assignees.data?.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Status" htmlFor="d-status">
                <Select
                  id="d-status"
                  value={enquiry.status}
                  disabled={!canManage || update.isPending}
                  onChange={(e) => change({ status: e.target.value as EnquiryStatus })}
                >
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {ENQUIRY_STATUS_LABELS[s]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </SectionCard>
          <SectionCard
            id="enquiry-history"
            icon={History}
            title="History"
            open={open.history}
            onToggle={() => toggle('history')}
          >
            {enquiry.history.length === 0 && (
              <p className="text-sm text-ink-muted">No history yet.</p>
            )}
            <ol className="space-y-3 text-sm">
              {enquiry.history.map((h, i) => (
                <li key={i} className="relative pl-5">
                  <span
                    className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-violet-500"
                    aria-hidden="true"
                  />
                  <p className="text-ink">
                    {HISTORY_LABELS[h.action] ?? h.action}
                    {describeChange(h.before, h.after) && (
                      <span className="text-ink-muted"> — {describeChange(h.before, h.after)}</span>
                    )}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatDateTime(h.at)}
                    {h.user ? ` · ${h.user.fullName}` : ''}
                  </p>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

// --- Contact messages ------------------------------------------------------------------------------

const MESSAGE_STATUS_LABELS: Record<ContactMessageStatus, string> = {
  NEW: 'New',
  READ: 'Read',
  ARCHIVED: 'Archived',
};
const DONE_TEXT: Record<ContactMessageStatus, string> = {
  NEW: 'moved back to new',
  READ: 'marked as read',
  ARCHIVED: 'archived',
};

export function ContactMessagesPage() {
  const [status, setStatus] = useState<ContactMessageStatus | ''>('NEW');
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const debounced = useDebouncedValue(search);
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const list = useContactMessages({
    status: status || undefined,
    search: debounced || undefined,
    page,
    pageSize,
  });
  const update = useUpdateContactMessage();
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  useEffect(() => {
    if (notice?.tone !== 'success') return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const setMessageStatus = async (m: ContactMessageItem, next: ContactMessageStatus) => {
    setNotice(null);
    try {
      await update.mutateAsync({ id: m.id, status: next });
      setNotice({ tone: 'success', text: `${m.fullName}'s message ${DONE_TEXT[next]}.` });
    } catch (e) {
      setNotice({ tone: 'error', text: errorMessages(e)[0] });
    }
  };
  const busyFor = (id: string) =>
    update.isPending && update.variables?.id === id ? update.variables.status : null;

  return (
    <div className="max-w-4xl">
      <ContactMessagesHero />
      <div className="mb-3 flex gap-2.5 sm:mb-4">
        <div className={`min-w-0 flex-1 p-2 sm:p-2.5 ${MSG_CARD}`}>
          <IconSelect
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ContactMessageStatus | '');
              setPage(1);
            }}
            aria-label="Filter by status"
            className="[&_select]:!h-11 [&_select]:!rounded-xl [&_select]:!border-[#E4E7F2] [&_select]:!text-[#142447] [&_select]:focus:!border-[#9254E8] [&_select]:focus:!ring-[#9254E8]/30"
          >
            <option value="">All messages</option>
            {CONTACT_MESSAGE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {MESSAGE_STATUS_LABELS[s]}
              </option>
            ))}
          </IconSelect>
        </div>
        <button
          type="button"
          onClick={() => setSearching((o) => !o)}
          aria-expanded={searching}
          aria-controls="message-search"
          aria-label="Search messages"
          className={`flex w-[60px] shrink-0 items-center justify-center text-[#142447] transition-colors hover:text-[#7138D4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] sm:w-16 ${MSG_CARD} ${searching || search ? '!border-[#C9B2F3] !bg-[#F8F4FF] text-[#7138D4]' : ''}`}
        >
          <Search className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      {searching && (
        <div id="message-search" className={`mb-3 p-2 sm:mb-4 sm:p-2.5 ${MSG_CARD}`}>
          <SearchBox
            autoFocus
            placeholder="Name, email, phone or message"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Search messages"
            className="[&_input]:!h-11 [&_input]:!rounded-xl [&_input]:!border-[#E4E7F2] [&_input]:focus:!border-[#9254E8] [&_input]:focus:!ring-[#9254E8]/30"
          />
        </div>
      )}
      {notice && (
        <div className="mb-3 sm:mb-4" role={notice.tone === 'success' ? 'status' : undefined}>
          <Alert tone={notice.tone === 'success' ? 'success' : undefined}>{notice.text}</Alert>
        </div>
      )}
      {list.isLoading ? (
        <PageSpinner />
      ) : list.isError ? (
        <Alert>{errorMessages(list.error)[0]}</Alert>
      ) : !list.data?.items.length ? (
        <div className={MSG_CARD}>
          <EmptyState
            icon={Mail}
            title="No messages"
            description={
              search
                ? 'Nothing matches your search.'
                : status === 'NEW'
                  ? 'You are all caught up.'
                  : undefined
            }
          />
        </div>
      ) : (
        <ul className="space-y-3.5 sm:space-y-4" aria-label="Contact messages">
          {list.data.items.map((m) => (
            <MessageCard
              key={m.id}
              item={m}
              busy={busyFor(m.id)}
              onSetStatus={(next) => void setMessageStatus(m, next)}
            />
          ))}
        </ul>
      )}
      {list.data && list.data.total > 0 && (
        <div className={`mt-3.5 sm:mt-4 ${MSG_CARD}`}>
          <Pagination
            className="py-3.5"
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={list.data.total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            nextClassName={MSG_NEXT_BUTTON}
          />
        </div>
      )}
    </div>
  );
}
