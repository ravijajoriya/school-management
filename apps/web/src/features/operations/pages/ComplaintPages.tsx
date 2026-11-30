import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUSES,
  COMPLAINT_STATUS_LABELS,
  PERMISSIONS,
  type ComplaintCategory,
  type ComplaintStatus,
} from '@school/shared';
import {
  ArrowLeft,
  FileText,
  Layers,
  Megaphone,
  NotebookPen,
  Phone,
  Plus,
  Search,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  PageSpinner,
  Pagination,
  Select,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { ComplaintCard, ComplaintStatusTile } from '../components/ComplaintParts';
import { OpsPageHeader } from '../components/OpsParts';
import { useFormErrors } from '../ops-utils';
import {
  useComplaint,
  useComplaintAssignees,
  useComplaints,
  useComplaintSummary,
  useCreateComplaint,
  useUpdateComplaint,
} from '../operations-api';
import { ExportButtons } from '@/features/reports/components/ExportButtons';
import { usePagination } from '@/lib/use-pagination';

const STATUS_TONE: Record<ComplaintStatus, 'amber' | 'navy' | 'green' | 'gray'> = {
  OPEN: 'amber',
  IN_PROGRESS: 'navy',
  RESOLVED: 'green',
  CLOSED: 'gray',
};

export function ComplaintsPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.COMPLAINTS_MANAGE);
  const [status, setStatus] = useState<ComplaintStatus | ''>('');
  const [category, setCategory] = useState<ComplaintCategory | ''>('');
  const [search, setSearch] = useState('');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const debounced = useDebouncedValue(search);
  const list = useComplaints({
    status: status || undefined,
    category: category || undefined,
    search: debounced,
    page,
    pageSize,
  });
  const summary = useComplaintSummary();
  const [creating, setCreating] = useState(false);
  const filterBy = (s: ComplaintStatus | '') => {
    setStatus(s);
    setPage(1);
  };
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={Megaphone}
        title="Complaints"
        description="Complaints and grievances from parents, students or staff, with who is handling them and how they were resolved."
        actions={
          <>
            <ExportButtons
              report="complaints"
              params={{ status: status || undefined }}
              size="md"
              className="contents [&_button]:min-w-[5.5rem]"
            />
            {manage && (
              <Button onClick={() => setCreating(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Log complaint
              </Button>
            )}
          </>
        }
      />
      {summary.data && (
        <div
          className="mb-3 grid grid-cols-2 gap-2.5 sm:mb-4 sm:grid-cols-4 sm:gap-3"
          aria-label="Complaint counts"
          role="group"
        >
          {COMPLAINT_STATUSES.map((s) => (
            <ComplaintStatusTile
              key={s}
              status={s}
              count={summary.data.byStatus[s] ?? 0}
              active={status === s}
              onClick={() => filterBy(status === s ? '' : s)}
            />
          ))}
        </div>
      )}
      <Card className="mb-3 p-3 sm:mb-4 sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Input
            id="cm-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Reference, subject or name"
            aria-label="Search"
            className="!pl-10"
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="flex items-end gap-2 sm:gap-3">
            <span className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-ink sm:h-10 sm:w-10">
              <Layers className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor="cm-status" className="mb-1 block text-[13px] text-ink sm:text-sm">
                Status
              </label>
              <Select
                id="cm-status"
                value={status}
                onChange={(e) => filterBy(e.target.value as ComplaintStatus | '')}
                className="!py-1.5 sm:!py-2"
              >
                <option value="">All</option>
                {COMPLAINT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {COMPLAINT_STATUS_LABELS[s]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex items-end gap-2 border-l border-gray-200 pl-3 sm:gap-3 sm:pl-4">
            <span className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-ink sm:h-10 sm:w-10">
              <Tag className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor="cm-category" className="mb-1 block text-[13px] text-ink sm:text-sm">
                Category
              </label>
              <Select
                id="cm-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ComplaintCategory | '');
                  setPage(1);
                }}
                className="!py-1.5 sm:!py-2"
              >
                <option value="">All</option>
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {COMPLAINT_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>
      {list.isLoading ? (
        <PageSpinner />
      ) : !list.data?.items.length ? (
        <Card>
          <EmptyState icon={Megaphone} title="No complaints" />
        </Card>
      ) : (
        <>
          <ul className="space-y-2.5 sm:space-y-3" aria-label="Complaints">
            {list.data.items.map((c) => (
              <ComplaintCard key={c.id} complaint={c} />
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
      {creating && <NewComplaintModal onClose={() => setCreating(false)} />}
    </div>
  );
}

function NewComplaintModal({ onClose }: { onClose: () => void }) {
  const create = useCreateComplaint();
  const assignees = useComplaintAssignees(true);
  const navigate = useNavigate();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    category: 'OTHER' as ComplaintCategory,
    subject: '',
    description: '',
    submittedByName: '',
    contactPhone: '',
    assignedTo: '',
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });
  const submit = async () => {
    errs.reset();
    try {
      const c = await create.mutateAsync(form);
      navigate(`/admin/complaints/${c.id}`);
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Modal
      open
      size="lg"
      icon={Megaphone}
      tone="blue"
      onClose={onClose}
      title="Log complaint"
      description="Report an issue or concern."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={submit} loading={create.isPending} className="flex-[1.4] sm:flex-none">
            Log complaint
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <IconRow icon={Tag}>
          <Field label="Category" htmlFor="nc-category" required>
            <Select id="nc-category" value={form.category} onChange={set('category')}>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {COMPLAINT_CATEGORY_LABELS[c]}
                </option>
              ))}
            </Select>
          </Field>
        </IconRow>
        <IconRow icon={FileText}>
          <Field label="Subject" htmlFor="nc-subject" error={errs.fields.subject} required>
            <Input
              id="nc-subject"
              value={form.subject}
              onChange={set('subject')}
              maxLength={180}
              placeholder="Brief title of the complaint"
            />
          </Field>
        </IconRow>
        <IconRow icon={NotebookPen}>
          <Field label="Details" htmlFor="nc-desc" error={errs.fields.description} required>
            <Textarea
              id="nc-desc"
              rows={4}
              value={form.description}
              onChange={set('description')}
              maxLength={DETAILS_MAX}
              placeholder="Describe the issue in detail…"
              aria-describedby="nc-desc-count"
            />
            <p id="nc-desc-count" className="text-right text-xs text-ink-muted">
              {form.description.length} / {DETAILS_MAX.toLocaleString('en-IN')}
            </p>
          </Field>
        </IconRow>
        <div className="grid gap-4 sm:grid-cols-2">
          <IconRow icon={UserRound}>
            <Field label="Raised by" htmlFor="nc-name">
              <Input
                id="nc-name"
                value={form.submittedByName}
                onChange={set('submittedByName')}
                placeholder="Parent, student or staff name"
              />
            </Field>
          </IconRow>
          <IconRow icon={Phone}>
            <Field label="Contact phone" htmlFor="nc-phone" error={errs.fields.contactPhone}>
              <Input
                id="nc-phone"
                type="tel"
                inputMode="tel"
                value={form.contactPhone}
                onChange={set('contactPhone')}
                placeholder="Enter 10-digit number"
              />
            </Field>
          </IconRow>
        </div>
        <IconRow icon={Users}>
          <Field label="Assign to" htmlFor="nc-assign" error={errs.fields.assignedTo}>
            <Select id="nc-assign" value={form.assignedTo} onChange={set('assignedTo')}>
              <option value="">Not yet</option>
              {assignees.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName}
                </option>
              ))}
            </Select>
          </Field>
        </IconRow>
      </div>
    </Modal>
  );
}

const DETAILS_MAX = 5000;

/** A form field with a soft icon tile to its left, lined up with the input. */
function IconRow({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-[26px] flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-ink sm:h-11 sm:w-11">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function ComplaintDetailPage() {
  const { id = '' } = useParams();
  const { can } = useAuth();
  const manage = can(PERMISSIONS.COMPLAINTS_MANAGE);
  const complaint = useComplaint(id);
  const assignees = useComplaintAssignees(manage);
  if (complaint.isLoading) return <PageSpinner />;
  if (!complaint.data) return <Alert>{errorMessages(complaint.error)[0]}</Alert>;
  const c = complaint.data;
  return (
    <div className="max-w-4xl">
      <Link
        to="/admin/complaints"
        className="mb-4 inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Complaints
      </Link>
      <PageHeader
        title={c.subject}
        description={`${c.referenceNumber} · ${COMPLAINT_CATEGORY_LABELS[c.category]} · logged ${formatDateTime(c.createdAt)} by ${c.createdBy}`}
      />
      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5">
            <p className="whitespace-pre-wrap text-sm text-ink">{c.description}</p>
            {(c.submittedByName || c.contactPhone) && (
              <p className="mt-3 text-xs text-ink-muted">
                Raised by {c.submittedByName ?? '—'}
                {c.contactPhone && ` · ${c.contactPhone}`}
              </p>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink">History</h2>
            <ol className="space-y-2 text-sm">
              {c.history.map((h, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>
                    <strong>{h.action}</strong>
                    {h.detail && ` — ${h.detail}`}
                    {h.user && <span className="text-ink-muted"> by {h.user}</span>}
                  </span>
                  <span className="whitespace-nowrap text-xs text-ink-muted">
                    {formatDateTime(h.at)}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        {manage ? (
          <ComplaintUpdateCard complaint={c} assignees={assignees.data ?? []} />
        ) : (
          <Card className="space-y-2 p-5 text-sm">
            <Badge tone={STATUS_TONE[c.status]}>{COMPLAINT_STATUS_LABELS[c.status]}</Badge>
            <p>Assigned to: {c.assignedTo?.fullName ?? '—'}</p>
            {c.resolutionNotes && <p className="whitespace-pre-wrap">{c.resolutionNotes}</p>}
          </Card>
        )}
      </div>
    </div>
  );
}

function ComplaintUpdateCard({
  complaint: c,
  assignees,
}: {
  complaint: NonNullable<ReturnType<typeof useComplaint>['data']>;
  assignees: { id: string; fullName: string }[];
}) {
  const update = useUpdateComplaint(c.id);
  const errs = useFormErrors();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    status: c.status,
    assignedTo: c.assignedTo?.id ?? '',
    resolutionNotes: c.resolutionNotes ?? '',
  });
  const submit = async () => {
    errs.reset();
    setSaved(false);
    try {
      await update.mutateAsync({
        status: form.status,
        assignedTo: form.assignedTo || null,
        resolutionNotes: form.resolutionNotes || null,
      });
      setSaved(true);
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <Card className="space-y-4 p-5">
      {errs.general && <Alert>{errs.general}</Alert>}
      {saved && <Alert tone="success">Saved.</Alert>}
      <Field label="Status" htmlFor="cu-status">
        <Select
          id="cu-status"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as ComplaintStatus })}
        >
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {COMPLAINT_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Assigned to" htmlFor="cu-assign" error={errs.fields.assignedTo}>
        <Select
          id="cu-assign"
          value={form.assignedTo}
          onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
        >
          <option value="">Nobody</option>
          {assignees.map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Resolution notes"
        htmlFor="cu-notes"
        error={errs.fields.resolutionNotes}
        hint="Required to resolve or close"
      >
        <textarea
          id="cu-notes"
          rows={4}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          value={form.resolutionNotes}
          onChange={(e) => setForm({ ...form, resolutionNotes: e.target.value })}
        />
      </Field>
      <Button onClick={submit} loading={update.isPending}>
        Save changes
      </Button>
    </Card>
  );
}
