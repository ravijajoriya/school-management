import {
  ANNOUNCEMENT_STATUSES,
  EVENT_STATUSES,
  MEDIA_CATEGORIES,
  MEDIA_CATEGORY_LABELS,
  type AnnouncementItem,
  type AnnouncementStatus,
  type EventItem,
  type EventStatus,
  type MediaCategory,
  type MediaItem,
  type NoticeItem,
} from '@school/shared';
import {
  Archive,
  CalendarDays,
  CalendarX2,
  CircleCheck,
  FileText,
  Filter,
  Image as ImageIcon,
  Info,
  Layers,
  Megaphone,
  Pencil,
  PencilLine,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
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
  Pagination,
  Select,
} from '@/components/ui';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { formatBytes, formatDateTime, fromLocalInput, toLocalInput } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { useRoles } from '../api';
import {
  useAnnouncements,
  useDeleteAnnouncement,
  useDeleteEvent,
  useDeleteMedia,
  useDeleteNotice,
  useEvents,
  useMedia,
  useNotices,
  useSaveAnnouncement,
  useSaveEvent,
  useSaveNotice,
  useUpdateMedia,
  useUploadMedia,
} from '../cms-api';
import { usePagination } from '@/lib/use-pagination';
import { useConfirm } from '@/lib/dialogs';
import { OpsPageHeader } from '@/features/operations/components/OpsParts';
import { IconSelect } from '@/components/common/ListParts';
import { AnnouncementCard } from './AnnouncementParts';
import { MEDIA_CARD, MediaCard, MediaIntro } from './MediaParts';
import { EventCard, EventStatusBadge, EventsHero, NewEventButton } from './EventParts';
import { endLabel } from './event-time';
import {
  NewNoticeButton,
  NoticeCard,
  NoticeStatusBadge,
  NoticeSurface,
  NoticesHero,
} from './NoticeParts';

const textarea =
  'block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-gold/40';

/** Shared state for "field: message" server errors in the small editors below. */
function useServerErrors() {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  return {
    fields,
    general,
    reset: () => {
      setFields({});
      setGeneral(null);
    },
    capture: (error: unknown) => {
      const r = splitFieldErrors(error);
      setFields(r.fields);
      setGeneral(r.general[0] ?? null);
    },
  };
}

// --- Announcements ----------------------------------------------------------------------------

export function AnnouncementsAdminPage() {
  const confirm = useConfirm();
  const [status, setStatus] = useState<AnnouncementStatus | ''>('');
  const [search, setSearch] = useState('');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const debounced = useDebouncedValue(search);
  const list = useAnnouncements({ status: status || undefined, search: debounced, page, pageSize });
  // Counts for the strip (one-row queries; only the totals are used).
  const all = useAnnouncements({ page: 1, pageSize: 1 });
  const published = useAnnouncements({ status: 'PUBLISHED', page: 1, pageSize: 1 });
  const drafts = useAnnouncements({ status: 'DRAFT', page: 1, pageSize: 1 });
  const remove = useDeleteAnnouncement();
  const [editing, setEditing] = useState<AnnouncementItem | 'new' | null>(null);

  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={Megaphone}
        title="Announcements"
        description="Public notices shown on the home page and the Announcements page."
        actions={
          <Button onClick={() => setEditing('new')} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" /> New announcement
          </Button>
        }
      />
      <div className="mb-3 flex gap-2 sm:mb-4 sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Search announcements"
            className="!pl-10"
          />
        </div>
        <div className="relative w-[10.5rem] shrink-0 sm:w-48">
          <Filter
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as AnnouncementStatus | '');
              setPage(1);
            }}
            aria-label="Filter by status"
            className="!pl-9"
          >
            <option value="">All statuses</option>
            {ANNOUNCEMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {all.data && (
        <div className="mb-3 grid grid-cols-3 rounded-xl bg-blue-50/80 py-3 sm:mb-4 [&>*+*]:border-l [&>*+*]:border-blue-200">
          {(
            [
              [FileText, 'text-blue-700', all.data.total, 'Total'],
              [CircleCheck, 'text-green-600', published.data?.total ?? 0, 'Published'],
              [PencilLine, 'text-ink-muted', drafts.data?.total ?? 0, 'Draft'],
            ] as const
          ).map(([Icon, tone, n, label]) => (
            <div key={label} className="flex items-center justify-center gap-2 sm:gap-3">
              <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${tone}`} aria-hidden="true" />
              <div>
                <p className="text-[17px] font-bold leading-tight text-brand-navy">{n}</p>
                <p className="text-[12.5px] text-ink-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {list.isLoading ? (
        <PageSpinner />
      ) : !list.data?.items.length ? (
        <Card>
          <EmptyState
            icon={Megaphone}
            title="No announcements"
            description="Create one to show it on the website."
          />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Announcements">
          {list.data.items.map((a) => (
            <AnnouncementCard
              key={a.id}
              item={a}
              onEdit={() => setEditing(a)}
              onDelete={async () => {
                if (
                  await confirm({
                    title: `Delete "${a.title}"?`,
                    confirmLabel: 'Delete',
                    tone: 'danger',
                  })
                )
                  void remove.mutate(a.id);
              }}
            />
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
      {editing && (
        <AnnouncementEditor
          item={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

const ANNOUNCEMENT_BODY_MAX = 10_000;

const STATUS_CHOICE: Record<AnnouncementStatus, [typeof FileText, string]> = {
  DRAFT: [FileText, 'text-ink-muted'],
  PUBLISHED: [CircleCheck, 'text-green-600'],
  ARCHIVED: [Archive, 'text-ink-muted'],
};

function AnnouncementEditor({
  item,
  onClose,
}: {
  item: AnnouncementItem | null;
  onClose: () => void;
}) {
  const save = useSaveAnnouncement();
  const errs = useServerErrors();
  const [form, setForm] = useState({
    title: item?.title ?? '',
    body: item?.body ?? '',
    status: item?.status ?? ('DRAFT' as AnnouncementStatus),
    publishAt: toLocalInput(item?.publishAt),
    expiresAt: toLocalInput(item?.expiresAt),
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.reset();
    try {
      await save.mutateAsync({
        id: item?.id,
        title: form.title,
        body: form.body,
        status: form.status,
        publishAt: fromLocalInput(form.publishAt),
        expiresAt: fromLocalInput(form.expiresAt),
      });
      onClose();
    } catch (error) {
      errs.capture(error);
    }
  };

  // Archiving only makes sense for something that already exists.
  const statuses = ANNOUNCEMENT_STATUSES.filter((st) => item || st !== 'ARCHIVED');

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? 'Edit announcement' : 'New announcement'}
      icon={Megaphone}
      tone="blue"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={() => submit()} loading={save.isPending} className="flex-1 sm:flex-none">
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errs.general && <Alert>{errs.general}</Alert>}
        <Field label="Title" htmlFor="a-title" error={errs.fields.title} required>
          <Input
            id="a-title"
            value={form.title}
            onChange={set('title')}
            invalid={!!errs.fields.title}
            maxLength={180}
            placeholder="e.g. School closed on Holi"
          />
        </Field>
        <Field label="Text" htmlFor="a-body" error={errs.fields.body} required>
          <textarea
            id="a-body"
            rows={5}
            className={`${textarea} text-base sm:text-sm`}
            value={form.body}
            onChange={set('body')}
            maxLength={ANNOUNCEMENT_BODY_MAX}
            aria-describedby="a-body-hint"
          />
          <div className="mt-1.5 flex items-start justify-between gap-3 text-[12.5px] text-ink-muted">
            <p id="a-body-hint" className="flex items-center gap-1.5">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              Plain text. Line breaks are kept.
            </p>
            <p className="shrink-0 tabular-nums" aria-live="polite">
              {form.body.length.toLocaleString('en-IN')} /{' '}
              {ANNOUNCEMENT_BODY_MAX.toLocaleString('en-IN')}
            </p>
          </div>
        </Field>
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-ink">Status</legend>
          <div
            className={`grid gap-2.5 sm:gap-3 ${statuses.length > 2 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}
          >
            {statuses.map((st) => {
              const [Icon, tone] = STATUS_CHOICE[st];
              const on = form.status === st;
              return (
                <label
                  key={st}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border ${st === 'ARCHIVED' ? 'col-span-2 sm:col-span-1' : ''} px-3 py-3 text-[15px] font-medium transition-colors sm:px-4 ${on ? 'border-blue-500 bg-blue-50 text-brand-navy' : 'border-gray-200 bg-white text-ink hover:border-brand-navy/40'} has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-gold/50`}
                >
                  <input
                    type="radio"
                    name="a-status"
                    value={st}
                    checked={on}
                    onChange={set('status')}
                    className="h-5 w-5 shrink-0 accent-blue-600"
                  />
                  <Icon className={`h-5 w-5 shrink-0 ${tone}`} aria-hidden="true" />
                  {st.charAt(0) + st.slice(1).toLowerCase()}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="space-y-4 pt-1">
          {(
            [
              ['a-from', 'Show from', CalendarDays, 'publishAt', 'Empty = immediately'],
              ['a-to', 'Hide after', CalendarX2, 'expiresAt', 'Empty = never'],
            ] as const
          ).map(([id, label, Icon, key, hint]) => (
            <div
              key={id}
              className="grid grid-cols-[6.75rem_1fr] items-start gap-x-2.5 sm:grid-cols-[9rem_1fr] sm:gap-x-3"
            >
              <label
                htmlFor={id}
                className="flex h-11 items-center gap-2 whitespace-nowrap text-[15px] font-medium text-ink sm:gap-2.5"
              >
                <Icon className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                {label}
              </label>
              <div className="min-w-0">
                <div className="relative">
                  <Input
                    id={id}
                    type="datetime-local"
                    value={form[key]}
                    onChange={set(key)}
                    invalid={!!errs.fields[key]}
                    aria-describedby={`${id}-hint`}
                    className="relative min-h-11 w-full !pr-9 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                  />
                  <CalendarDays
                    className="pointer-events-none absolute right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
                    aria-hidden="true"
                  />
                </div>
                {errs.fields[key] ? (
                  <p id={`${id}-hint`} className="mt-1 text-[12.5px] text-red-700">
                    {errs.fields[key]}
                  </p>
                ) : (
                  <p id={`${id}-hint`} className="mt-1 text-[12.5px] text-ink-muted">
                    {hint}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}

// --- Events -------------------------------------------------------------------------------------

export function EventsAdminPage() {
  const confirm = useConfirm();
  const [when, setWhen] = useState<'upcoming' | 'past' | ''>('upcoming');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const list = useEvents({ when: when || undefined, page, pageSize });
  const remove = useDeleteEvent();
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const askDelete = async (ev: EventItem) => {
    if (await confirm({ title: `Delete "${ev.title}"?`, confirmLabel: 'Delete', tone: 'danger' }))
      void remove.mutate(ev.id);
  };
  const deleting = (id: string) => remove.isPending && remove.variables === id;
  return (
    <div className="max-w-5xl">
      <EventsHero />
      <NewEventButton onClick={() => setEditing('new')} />
      <IconSelect
        value={when}
        onChange={(e) => {
          setWhen(e.target.value as typeof when);
          setPage(1);
        }}
        aria-label="Filter by time"
        className="mb-3 sm:mb-4 sm:max-w-xs [&_select]:!h-12 [&_select]:!rounded-2xl [&_select]:!border-[#E4E7F2] [&_select]:!pl-4 [&_select]:!text-[16px] [&_select]:!text-[#182447] [&_select]:shadow-[0_6px_20px_-12px_rgba(113,56,212,0.25)] [&_select]:focus:!border-[#9254E8] [&_select]:focus:!ring-[#9254E8]/30"
      >
        <option value="upcoming">Upcoming</option>
        <option value="past">Past</option>
        <option value="">All events</option>
      </IconSelect>
      {list.isLoading ? (
        <PageSpinner />
      ) : list.isError ? (
        <Alert>{errorMessages(list.error)[0]}</Alert>
      ) : !list.data?.items.length ? (
        <NoticeSurface>
          <EmptyState
            icon={CalendarDays}
            title="No events"
            description={
              when === 'upcoming'
                ? 'Nothing coming up. Add an event to show it on the website.'
                : when === 'past'
                  ? 'No past events yet.'
                  : undefined
            }
          />
        </NoticeSurface>
      ) : (
        <>
          <ul className="space-y-3.5 md:hidden" aria-label="Events">
            {list.data.items.map((ev) => (
              <EventCard
                key={ev.id}
                item={ev}
                onEdit={() => setEditing(ev)}
                onDelete={() => void askDelete(ev)}
                deleting={deleting(ev.id)}
              />
            ))}
          </ul>
          <NoticeSurface className="hidden overflow-x-auto p-2 md:block">
            <table className="min-w-full border-separate border-spacing-0 text-sm text-[#182447]">
              <thead className="bg-[#F1E8FF]/70 text-left">
                <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold [&>th:first-child]:rounded-l-xl [&>th:last-child]:rounded-r-xl">
                  <th>Event</th>
                  <th>When</th>
                  <th>Venue</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-[#EEF0F7]">
                {list.data.items.map((ev) => (
                  <tr key={ev.id} className="[&>td]:px-4 [&>td]:py-3">
                    <td className="font-semibold">{ev.title}</td>
                    <td className="text-[#596579]">
                      {formatDateTime(ev.startsAt)}
                      {ev.endsAt && (
                        <span className="block text-xs">
                          until {endLabel(ev.startsAt, ev.endsAt)}
                        </span>
                      )}
                    </td>
                    <td className="text-[#596579]">{ev.venue ?? '—'}</td>
                    <td>
                      <EventStatusBadge status={ev.status} />
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditing(ev)}
                        aria-label={`Edit ${ev.title}`}
                        className="!text-[#7138D4] hover:!bg-[#F1E8FF]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void askDelete(ev)}
                        disabled={deleting(ev.id)}
                        aria-label={`Delete ${ev.title}`}
                        className="!text-red-600 hover:!bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </NoticeSurface>
        </>
      )}
      {list.data && list.data.total > 0 && (
        <NoticeSurface className="mt-3.5 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={list.data.total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </NoticeSurface>
      )}
      {editing && (
        <EventEditor item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function EventEditor({ item, onClose }: { item: EventItem | null; onClose: () => void }) {
  const save = useSaveEvent();
  const errs = useServerErrors();
  const [form, setForm] = useState({
    title: item?.title ?? '',
    description: item?.description ?? '',
    venue: item?.venue ?? '',
    startsAt: toLocalInput(item?.startsAt),
    endsAt: toLocalInput(item?.endsAt),
    status: item?.status ?? ('DRAFT' as EventStatus),
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.reset();
    try {
      await save.mutateAsync({
        id: item?.id,
        title: form.title,
        description: form.description || null,
        venue: form.venue || null,
        startsAt: fromLocalInput(form.startsAt) ?? '',
        endsAt: fromLocalInput(form.endsAt),
        status: form.status,
      });
      onClose();
    } catch (error) {
      errs.capture(error);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? 'Edit event' : 'New event'}
      size="lg"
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
        <Field label="Title" htmlFor="e-title" error={errs.fields.title} required>
          <Input
            id="e-title"
            value={form.title}
            onChange={set('title')}
            invalid={!!errs.fields.title}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts" htmlFor="e-start" error={errs.fields.startsAt} required>
            <Input
              id="e-start"
              type="datetime-local"
              value={form.startsAt}
              onChange={set('startsAt')}
              invalid={!!errs.fields.startsAt}
            />
          </Field>
          <Field label="Ends" htmlFor="e-end" error={errs.fields.endsAt}>
            <Input id="e-end" type="datetime-local" value={form.endsAt} onChange={set('endsAt')} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Venue" htmlFor="e-venue">
            <Input
              id="e-venue"
              value={form.venue}
              onChange={set('venue')}
              placeholder="School Auditorium"
            />
          </Field>
          <Field
            label="Status"
            htmlFor="e-status"
            hint="Only published and cancelled events appear on the website."
          >
            <Select id="e-status" value={form.status} onChange={set('status')}>
              {EVENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Description" htmlFor="e-desc">
          <textarea
            id="e-desc"
            rows={5}
            className={textarea}
            value={form.description}
            onChange={set('description')}
          />
        </Field>
      </form>
    </Modal>
  );
}

// --- Internal notices ------------------------------------------------------------------------------

const NOTICE_NEXT =
  'bg-gradient-to-r from-[#7138D4] to-[#9254E8] !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8] disabled:!from-[#A68AE0] disabled:!to-[#B79BEA]';

export function NoticesAdminPage() {
  const confirm = useConfirm();
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const list = useNotices(page, pageSize);
  const roles = useRoles();
  const remove = useDeleteNotice();
  const [editing, setEditing] = useState<NoticeItem | 'new' | null>(null);
  const [now] = useState(() => Date.now());
  /** Role name for the audience code ("TEACHER" → "Teacher"); no code = all staff. */
  const audience = (code: string | null) =>
    code
      ? (roles.data?.find((r) => r.code === code)?.name ??
        code.charAt(0) + code.slice(1).toLowerCase().replace(/_/g, ' '))
      : 'All staff';
  const askDelete = async (n: NoticeItem) => {
    if (await confirm({ title: `Delete "${n.title}"?`, confirmLabel: 'Delete', tone: 'danger' }))
      void remove.mutate(n.id);
  };
  const deleting = (id: string) => remove.isPending && remove.variables === id;

  return (
    <div className="max-w-5xl">
      <NoticesHero />
      <NewNoticeButton onClick={() => setEditing('new')} />
      {list.isLoading ? (
        <PageSpinner />
      ) : list.isError ? (
        <Alert>{errorMessages(list.error)[0]}</Alert>
      ) : !list.data?.items.length ? (
        <NoticeSurface>
          <EmptyState
            icon={Megaphone}
            title="No notices"
            description="Create one to show it on staff dashboards."
          />
        </NoticeSurface>
      ) : (
        <>
          <ul className="space-y-3.5 md:hidden" aria-label="Staff notices">
            {list.data.items.map((n) => (
              <NoticeCard
                key={n.id}
                item={n}
                audience={audience(n.audienceRoleCode)}
                now={now}
                onEdit={() => setEditing(n)}
                onDelete={() => void askDelete(n)}
                deleting={deleting(n.id)}
              />
            ))}
          </ul>
          <NoticeSurface className="hidden overflow-x-auto p-2 md:block">
            <table className="min-w-full border-separate border-spacing-0 text-sm text-[#142447]">
              <thead className="bg-[#F1E8FF]/70 text-left">
                <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold [&>th:first-child]:rounded-l-xl [&>th:last-child]:rounded-r-xl">
                  <th>Title</th>
                  <th>For</th>
                  <th>Visible</th>
                  <th>Created</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-[#EEF0F7]">
                {list.data.items.map((n) => (
                  <tr key={n.id} className="[&>td]:px-4 [&>td]:py-3">
                    <td className="font-semibold">{n.title}</td>
                    <td className="text-[#53617A]">{audience(n.audienceRoleCode)}</td>
                    <td>
                      <NoticeStatusBadge item={n} now={now} />
                    </td>
                    <td className="text-[#53617A]">
                      {formatDateTime(n.createdAt)} · {n.createdBy.fullName}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditing(n)}
                        aria-label={`Edit ${n.title}`}
                        className="!text-[#7138D4] hover:!bg-[#F1E8FF]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void askDelete(n)}
                        disabled={deleting(n.id)}
                        aria-label={`Delete ${n.title}`}
                        className="!text-[#DC2626] hover:!bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </NoticeSurface>
        </>
      )}
      {list.data && list.data.total > 0 && (
        <NoticeSurface className="mt-3.5 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={list.data.total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            nextClassName={NOTICE_NEXT}
          />
        </NoticeSurface>
      )}
      {editing && (
        <NoticeEditor item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function NoticeEditor({ item, onClose }: { item: NoticeItem | null; onClose: () => void }) {
  const save = useSaveNotice();
  const roles = useRoles();
  const errs = useServerErrors();
  const [form, setForm] = useState({
    title: item?.title ?? '',
    body: item?.body ?? '',
    audienceRoleCode: item?.audienceRoleCode ?? '',
    publishAt: toLocalInput(item?.publishAt),
    expiresAt: toLocalInput(item?.expiresAt),
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    errs.reset();
    try {
      await save.mutateAsync({
        id: item?.id,
        title: form.title,
        body: form.body,
        audienceRoleCode: form.audienceRoleCode || null,
        publishAt: fromLocalInput(form.publishAt),
        expiresAt: fromLocalInput(form.expiresAt),
      });
      onClose();
    } catch (error) {
      errs.capture(error);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={item ? 'Edit notice' : 'New notice'}
      size="lg"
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
        <Field label="Title" htmlFor="n-title" error={errs.fields.title} required>
          <Input id="n-title" value={form.title} onChange={set('title')} />
        </Field>
        <Field label="Text" htmlFor="n-body" error={errs.fields.body} required>
          <textarea
            id="n-body"
            rows={5}
            className={textarea}
            value={form.body}
            onChange={set('body')}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Show to" htmlFor="n-aud" error={errs.fields.audienceRoleCode}>
            <Select id="n-aud" value={form.audienceRoleCode} onChange={set('audienceRoleCode')}>
              <option value="">All staff</option>
              {roles.data?.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Show from" htmlFor="n-from" hint="Empty = now">
            <Input
              id="n-from"
              type="datetime-local"
              value={form.publishAt}
              onChange={set('publishAt')}
            />
          </Field>
          <Field
            label="Hide after"
            htmlFor="n-to"
            error={errs.fields.expiresAt}
            hint="Empty = never"
          >
            <Input
              id="n-to"
              type="datetime-local"
              value={form.expiresAt}
              onChange={set('expiresAt')}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

// --- Media library -----------------------------------------------------------------------------------

export function MediaLibraryPage() {
  const confirm = useConfirm();
  const [category, setCategory] = useState<MediaCategory | ''>('');
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>('CAMPUS');
  const { page, pageSize, setPage, setPageSize, pageSizeOptions } = usePagination({
    key: 'media',
    defaultSize: 24,
    options: [12, 24, 48, 96],
  });
  const media = useMedia({ category: category || undefined, page, pageSize });
  const upload = useUploadMedia();
  const update = useUpdateMedia();
  const remove = useDeleteMedia();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [bulk, setBulk] = useState<string | null>(null);

  const items = media.data?.items ?? [];
  const chosen = items.filter((m) => selected.has(m.id));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const changePage = (p: number) => {
    setSelected(new Set());
    setPage(p);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const failed: string[] = [];
    setNotice(null);
    for (const [i, file] of Array.from(files).entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        await upload.mutateAsync({ file, category: uploadCategory, isPublic: true });
      } catch (e) {
        failed.push(`${file.name}: ${errorMessages(e)[0].replace(/^file: /, '')}`);
      }
    }
    setProgress(null);
    setErrors(failed);
    const done = files.length - failed.length;
    if (done) setNotice(`Uploaded ${done} photo${done === 1 ? '' : 's'}.`);
  };

  /** Runs one change per photo (the existing single-photo API) and reports what failed. */
  const runBulk = async (
    list: MediaItem[],
    verb: string,
    act: (m: MediaItem) => Promise<unknown>,
  ) => {
    const failed: string[] = [];
    setNotice(null);
    setErrors([]);
    for (const [i, m] of list.entries()) {
      setBulk(`${verb} ${i + 1} of ${list.length}…`);
      try {
        await act(m);
      } catch (e) {
        failed.push(`${m.title ?? 'Untitled'}: ${errorMessages(e)[0]}`);
      }
    }
    setBulk(null);
    setSelected(new Set());
    setErrors(failed);
    const done = list.length - failed.length;
    if (done) setNotice(`${verb.replace(/ing$/, 'ed')} ${done} photo${done === 1 ? '' : 's'}.`);
  };
  const deleteOne = async (m: MediaItem) => {
    if (
      await confirm({
        title: 'Delete this image permanently?',
        confirmLabel: 'Delete',
        tone: 'danger',
      })
    )
      await runBulk([m], 'Deleting', (x) => remove.mutateAsync(x.id));
  };
  const deleteChosen = async () => {
    if (
      await confirm({
        title: `Delete ${chosen.length} image${chosen.length === 1 ? '' : 's'} permanently?`,
        confirmLabel: 'Delete',
        tone: 'danger',
      })
    )
      await runBulk(chosen, 'Deleting', (x) => remove.mutateAsync(x.id));
  };

  return (
    <div className="max-w-6xl">
      <MediaIntro />

      <div className={`mb-3 p-3.5 sm:mb-4 sm:p-4 ${MEDIA_CARD}`}>
        <label htmlFor="up-cat" className="mb-1.5 block text-[15px] font-semibold text-[#202B3C]">
          Upload into category
        </label>
        <div className="grid gap-2.5 min-[380px]:grid-cols-[minmax(0,1fr)_auto] sm:max-w-xl">
          <IconSelect
            id="up-cat"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value as MediaCategory)}
            className="[&_select]:!h-12 [&_select]:!rounded-xl [&_select]:!border-[#E5E9F0] [&_select]:!pl-3.5 [&_select]:!text-[16px] [&_select]:!text-[#202B3C]"
          >
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {MEDIA_CATEGORY_LABELS[c]}
              </option>
            ))}
          </IconSelect>
          <input
            ref={input}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <Button
            onClick={() => input.current?.click()}
            loading={!!progress}
            className="!h-12 !rounded-xl !bg-[#142B50] !px-5 text-[15.5px] !font-semibold hover:!bg-[#1d3a6a]"
          >
            {!progress && <Upload className="h-5 w-5" aria-hidden="true" />}{' '}
            {progress ?? 'Upload photos'}
          </Button>
        </div>
        <p className="mt-3 flex items-start gap-2.5 rounded-xl bg-[#F1EEFD] px-3 py-2.5 text-[13.5px] leading-snug text-[#4B4F72]">
          <ImageIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#8874E8]" aria-hidden="true" />
          Academic, Sports, Events, Activities and Campus photos appear in the public gallery.
        </p>
        {errors.length > 0 && (
          <div className="mt-3">
            <Alert>
              {errors.map((e) => (
                <div key={e}>{e}</div>
              ))}
            </Alert>
          </div>
        )}
        {notice && (
          <div className="mt-3" role="status">
            <Alert tone="success">{notice}</Alert>
          </div>
        )}
      </div>

      <div className={`mb-3 p-2.5 sm:mb-4 sm:p-3 ${MEDIA_CARD}`}>
        <IconSelect
          icon={Layers}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as MediaCategory | '');
            changePage(1);
          }}
          aria-label="Filter by category"
          className="sm:max-w-sm [&>span]:!left-3.5 [&>span_svg]:!h-5 [&>span_svg]:!w-5 [&_select]:!h-12 [&_select]:!rounded-xl [&_select]:!border-[#E5E9F0] [&_select]:!pl-11 [&_select]:!text-[16px] [&_select]:!font-medium [&_select]:!text-[#202B3C]"
        >
          <option value="">All categories</option>
          {MEDIA_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {MEDIA_CATEGORY_LABELS[c]}
            </option>
          ))}
        </IconSelect>
      </div>

      {media.isLoading ? (
        <PageSpinner />
      ) : media.isError ? (
        <Alert>{errorMessages(media.error)[0]}</Alert>
      ) : !items.length ? (
        <div className={MEDIA_CARD}>
          <EmptyState
            icon={ImageIcon}
            title="No images yet"
            description={
              category ? 'No photos in this category.' : 'Upload photos to use them on the website.'
            }
          />
        </div>
      ) : (
        <div className="rounded-[20px] bg-white/60 p-2 sm:p-3">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <p className="text-[13px] text-[#647084]">
              {selected.size
                ? `${selected.size} selected`
                : 'Tap a photo to edit it, or tick photos to act on several.'}
            </p>
            <button
              type="button"
              onClick={() =>
                setSelected(
                  chosen.length === items.length ? new Set() : new Set(items.map((m) => m.id)),
                )
              }
              className="h-9 shrink-0 rounded-lg px-2 text-[13.5px] font-semibold text-[#8874E8] hover:bg-[#F1EEFD]"
            >
              {chosen.length === items.length ? 'Clear selection' : 'Select all'}
            </button>
          </div>
          <ul
            className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            aria-label="Photos"
          >
            {items.map((m) => (
              <MediaCard
                key={m.id}
                item={m}
                selected={selected.has(m.id)}
                onToggleSelect={() => toggle(m.id)}
                onOpen={() => setEditing(m)}
                onToggleVisibility={() =>
                  void runBulk([m], 'Updating', (x) =>
                    update.mutateAsync({ id: x.id, isPublic: !x.isPublic }),
                  )
                }
                onDelete={() => void deleteOne(m)}
              />
            ))}
          </ul>
        </div>
      )}

      {chosen.length > 0 && (
        <div className="sticky -bottom-8 z-20 mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5E9F0] bg-white/95 p-2.5 shadow-lg backdrop-blur sm:-bottom-6">
          <span className="mr-auto pl-1 text-[14px] font-semibold text-[#202B3C]">
            {bulk ?? `${chosen.length} selected`}
          </span>
          <label className="sr-only" htmlFor="bulk-move">
            Move selected to
          </label>
          <select
            id="bulk-move"
            value=""
            disabled={!!bulk}
            onChange={(e) => {
              const to = e.target.value as MediaCategory;
              if (to)
                void runBulk(chosen, 'Moving', (x) =>
                  update.mutateAsync({ id: x.id, category: to }),
                );
            }}
            className="h-11 rounded-xl border border-[#E5E9F0] bg-white px-3 text-base text-[#202B3C] sm:text-sm"
          >
            <option value="">Move to…</option>
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {MEDIA_CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
          <Button
            variant="danger"
            disabled={!!bulk}
            onClick={() => void deleteChosen()}
            className="!h-11 !rounded-xl"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
          </Button>
        </div>
      )}

      {media.data && media.data.total > 0 && (
        <div className={`mt-3 sm:mt-4 ${MEDIA_CARD}`}>
          <Pagination
            className="py-3.5"
            page={media.data.page}
            totalPages={media.data.totalPages}
            total={media.data.total}
            onChange={changePage}
            pageSize={pageSize}
            onPageSizeChange={(n) => {
              setSelected(new Set());
              setPageSize(n);
            }}
            pageSizeOptions={pageSizeOptions}
          />
        </div>
      )}
      {editing && <MediaEditor item={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function MediaEditor({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const confirm = useConfirm();
  const update = useUpdateMedia();
  const remove = useDeleteMedia();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: item.title ?? '',
    altText: item.altText ?? '',
    category: item.category,
    isPublic: item.isPublic,
  });
  const onSave = async () => {
    setError(null);
    try {
      await update.mutateAsync({
        id: item.id,
        title: form.title || null,
        altText: form.altText || null,
        category: form.category,
        isPublic: form.isPublic,
      });
      onClose();
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  const onDelete = async () => {
    if (
      !(await confirm({
        title: 'Delete this image permanently?',
        confirmLabel: 'Delete',
        tone: 'danger',
      }))
    )
      return;
    setError(null);
    try {
      await remove.mutateAsync(item.id);
      onClose();
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title="Image details"
      footer={
        <>
          <Button
            variant="danger"
            className="mr-auto"
            onClick={onDelete}
            loading={remove.isPending}
          >
            Delete
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave} loading={update.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {item.isPublic && (
          <img src={item.url} alt="" className="max-h-56 w-full rounded-md object-contain" />
        )}
        <Field label="Title" htmlFor="m-title">
          <Input
            id="m-title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </Field>
        <Field label="Description for screen readers (alt text)" htmlFor="m-alt">
          <Input
            id="m-alt"
            value={form.altText}
            onChange={(e) => setForm((f) => ({ ...f, altText: e.target.value }))}
          />
        </Field>
        <Field label="Category" htmlFor="m-cat">
          <Select
            id="m-cat"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as MediaCategory }))}
          >
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {MEDIA_CATEGORY_LABELS[c]}
              </option>
            ))}
          </Select>
        </Field>
        <Checkbox
          label="Visible on the public website"
          checked={form.isPublic}
          onChange={(e) => setForm((f) => ({ ...f, isPublic: e.target.checked }))}
        />
        <p className="text-xs text-ink-muted">
          Uploaded {formatDateTime(item.createdAt)} by {item.uploadedBy.fullName} ·{' '}
          {formatBytes(item.fileSizeBytes)}
        </p>
      </div>
    </Modal>
  );
}
