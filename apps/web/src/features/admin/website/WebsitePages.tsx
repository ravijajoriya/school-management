import {
  PAGE_CONTENT_SCHEMAS,
  PAGE_KEYS,
  PAGE_LABELS,
  SITE_ICONS,
  pageKeySchema,
  type PageKey,
  type SiteIcon,
} from '@school/shared';
import {
  AppWindow,
  ArrowDown,
  ArrowUp,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  House,
  ImageIcon,
  Info,
  Landmark,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { Fragment, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Link, useBlocker, useParams } from 'react-router';
import { SiteIconView } from '@/components/common/icons';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageSpinner,
  Select,
} from '@/components/ui';
import { errorMessages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/format';
import { mediaUrl } from '@/lib/public-api';
import { usePublishPage, useSavePage, useWebsitePage, useWebsitePages } from '../cms-api';
import { MediaPicker } from '../cms/MediaPicker';
import { OpsPageHeader } from '@/features/operations/components/OpsParts';
import { ListItemCard, PageSection, PageTabs, PublishStatus } from './EditorParts';
import { PAGE_DESCRIPTIONS, PAGE_FIELDS, PAGE_PUBLIC_PATHS, type FieldDef } from './page-fields';

type Json = Record<string, unknown>;

// --- Page list ----------------------------------------------------------------------------

const PAGE_LOOK: Record<PageKey, [typeof Landmark, string]> = {
  site: [Landmark, 'bg-blue-50 text-blue-700'],
  home: [House, 'bg-violet-50 text-violet-700'],
  about: [Users, 'bg-orange-50 text-orange-600'],
  academics: [GraduationCap, 'bg-green-50 text-green-700'],
  facilities: [Building2, 'bg-sky-50 text-sky-700'],
  admissions: [FileText, 'bg-rose-50 text-rose-600'],
};

export function WebsitePagesPage() {
  const pages = useWebsitePages();
  const [q, setQ] = useState('');
  if (pages.isLoading) return <PageSpinner />;
  if (pages.isError) return <Alert>{errorMessages(pages.error)[0]}</Alert>;
  const byKey = new Map(pages.data?.map((p) => [p.pageKey, p]));
  const needle = q.trim().toLowerCase();
  const keys = PAGE_KEYS.filter(
    (k) => !needle || `${PAGE_LABELS[k]} ${PAGE_DESCRIPTIONS[k]}`.toLowerCase().includes(needle),
  );
  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={AppWindow}
        title="Website Pages"
        description="Edit the public website. Changes are saved as a draft and go live only when you publish."
      />
      <div className="relative mb-3 sm:mb-4">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search pages…"
          aria-label="Search pages"
          className="!pl-10"
        />
      </div>
      {!keys.length ? (
        <Card>
          <EmptyState icon={AppWindow} title="No page matches your search" />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Website pages">
          {keys.map((key) => {
            const page = byKey.get(key);
            const [Icon, tone] = PAGE_LOOK[key];
            return (
              <li key={key}>
                <Link
                  to={`/admin/website/${key}`}
                  className="flex items-start gap-3 rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 transition-colors hover:border-brand-navy/30 sm:gap-4 sm:p-4"
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[15.5px] font-bold leading-snug text-brand-navy sm:text-[16px]">
                        {PAGE_LABELS[key]}
                      </span>
                      {page &&
                        (page.hasUnpublishedChanges ? (
                          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[12.5px] font-semibold text-amber-800">
                            <span
                              className="h-2 w-2 rounded-full bg-amber-500"
                              aria-hidden="true"
                            />
                            Unpublished changes
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-[12.5px] font-semibold text-green-800">
                            <span
                              className="h-2 w-2 rounded-full bg-green-600"
                              aria-hidden="true"
                            />
                            Live
                          </span>
                        ))}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted sm:text-[13.5px]">
                      {PAGE_DESCRIPTIONS[key]}
                    </span>
                    {page && (
                      <span className="mt-1.5 flex items-start gap-1.5 text-[11.5px] text-ink-muted sm:text-[12px]">
                        <Clock className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Last edited {formatDateTime(page.updatedAt)}
                          {page.updatedBy ? ` by ${page.updatedBy.fullName}` : ''}
                        </span>
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    className="mt-3 h-5 w-5 shrink-0 self-center text-ink"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// --- Page editor ----------------------------------------------------------------------------

export function PageEditorPage() {
  const parsed = pageKeySchema.safeParse(useParams().key);
  if (!parsed.success) return <Alert>Unknown page.</Alert>;
  return <PageEditor key={parsed.data} pageKey={parsed.data} />;
}

function PageEditor({ pageKey }: { pageKey: PageKey }) {
  const page = useWebsitePage(pageKey);
  if (page.isLoading) return <PageSpinner />;
  if (page.isError || !page.data) return <Alert>{errorMessages(page.error)[0]}</Alert>;
  return (
    <EditorForm
      pageKey={pageKey}
      initial={page.data.content as unknown as Json}
      hasUnpublished={page.data.hasUnpublishedChanges}
      publishedAt={page.data.publishedAt}
    />
  );
}

function EditorForm({
  pageKey,
  initial,
  hasUnpublished,
  publishedAt,
}: {
  pageKey: PageKey;
  initial: Json;
  hasUnpublished: boolean;
  publishedAt: string | null;
}) {
  const [value, setValue] = useState<Json>(initial);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const save = useSavePage();
  const publish = usePublishPage();

  // Warn before leaving with unsaved edits.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );

  const update = (path: (string | number)[], v: unknown) => {
    setValue((prev) => setIn(prev, path, v) as Json);
    setDirty(true);
  };

  // Pages with tabs show one part at a time; errors elsewhere switch to (and mark) their tab.
  const fields = PAGE_FIELDS[pageKey];
  const tabs = fields.flatMap((f) => (f.kind === 'tab' ? [f] : []));
  const [tab, setTab] = useState(tabs[0]?.key ?? '');
  const activeTab = tabs.find((t) => t.key === tab);
  const tabOf = (errorPath: string) =>
    tabs.find((t) => t.fields.some((f) => errorPath === f.key || errorPath.startsWith(`${f.key}.`)))
      ?.key;
  const errorTabs = new Set(Object.keys(errors).flatMap((k) => tabOf(k) ?? []));
  const showErrors = (next: Record<string, string>) => {
    setErrors(next);
    const keys = Object.keys(next);
    if (!keys.some((k) => tabOf(k) === tab)) {
      const first = keys.map(tabOf).find(Boolean);
      if (first) setTab(first);
    }
  };

  const validate = (): boolean => {
    const result = PAGE_CONTENT_SCHEMAS[pageKey].safeParse(value);
    if (result.success) {
      setErrors({});
      return true;
    }
    showErrors(Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message])));
    setMessage({ tone: 'error', text: 'Please fix the highlighted fields.' });
    return false;
  };

  const doSave = async () => {
    setMessage(null);
    if (!validate()) return false;
    try {
      await save.mutateAsync({ key: pageKey, content: value });
      setDirty(false);
      return true;
    } catch (error) {
      const msgs = errorMessages(error);
      showErrors(
        Object.fromEntries(
          msgs
            .map((m) => /^content\.([\w.]+): (.+)$/.exec(m))
            .filter(Boolean)
            .map((m) => [m![1], m![2]]),
        ),
      );
      setMessage({ tone: 'error', text: msgs[0] });
      return false;
    }
  };

  const onSave = async () => {
    if (await doSave())
      setMessage({
        tone: 'success',
        text: 'Draft saved. Publish when you are ready to make it live.',
      });
  };

  const onPublish = async () => {
    if (dirty && !(await doSave())) return;
    try {
      await publish.mutateAsync(pageKey);
      setMessage({ tone: 'success', text: 'Published! The website now shows these changes.' });
    } catch (error) {
      setMessage({ tone: 'error', text: errorMessages(error)[0] });
    }
  };

  const [LookIcon, lookTone] = PAGE_LOOK[pageKey];
  const busy = save.isPending || publish.isPending;

  return (
    <div className="max-w-4xl">
      <header className="mb-4 flex items-start gap-2.5 sm:mb-5 sm:gap-4">
        <Link
          to="/admin/website"
          aria-label="Back to Website Pages"
          className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-ink shadow-sm sm:w-10 hover:border-brand-navy/40 hover:text-brand-navy"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${lookTone}`}
        >
          <LookIcon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[19px] font-bold leading-tight text-brand-navy sm:text-2xl">
            {PAGE_LABELS[pageKey]}
          </h1>
          <p className="mt-1 text-[14px] text-ink-muted sm:text-[15px]">
            {PAGE_DESCRIPTIONS[pageKey]}
          </p>
          <a
            href={PAGE_PUBLIC_PATHS[pageKey]}
            target="_blank"
            rel="noreferrer"
            className="mt-1.5 inline-flex items-center gap-1.5 text-[15px] font-medium text-blue-800 hover:underline"
          >
            View live page <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </header>
      <PublishStatus
        state={dirty ? 'unsaved' : hasUnpublished || save.isSuccess ? 'draft' : 'live'}
        publishedAt={publish.data?.publishedAt ?? publishedAt}
      />
      {message && (
        <div className="mb-4">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}
      {activeTab ? (
        <>
          <PageTabs tabs={tabs} active={tab} onChange={setTab} withErrors={errorTabs} />
          <div
            id={`tabpanel-${activeTab.key}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab.key}`}
          >
            <Card className="space-y-4 p-3 sm:space-y-5 sm:p-5">
              {activeTab.heading && (
                <h2 className="text-[18px] font-bold text-brand-navy sm:text-xl">
                  {activeTab.heading}
                </h2>
              )}
              <Fields
                fields={activeTab.fields}
                value={value}
                path={[]}
                errors={errors}
                onChange={update}
              />
            </Card>
          </div>
        </>
      ) : (
        <Card className="space-y-5 p-3 sm:space-y-6 sm:p-5">
          <Fields fields={fields} value={value} path={[]} errors={errors} onChange={update} />
        </Card>
      )}
      <div className="sticky -bottom-8 z-20 -mx-4 -mb-8 mt-4 grid sm:-bottom-6 sm:-mb-6 grid-cols-2 gap-3 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:flex sm:justify-end sm:px-6">
        <Button
          variant="secondary"
          onClick={onSave}
          loading={save.isPending}
          disabled={!dirty || busy}
        >
          <FileText className="h-4 w-4" aria-hidden="true" /> Save draft
        </Button>
        <Button onClick={onPublish} loading={publish.isPending} disabled={busy}>
          <Send className="h-4 w-4" aria-hidden="true" /> Publish
        </Button>
      </div>
      {blocker.state === 'blocked' && (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto w-fit max-w-[calc(100%-2rem)]">
          <Alert tone="warning">
            <span className="mr-3">You have unsaved edits. Leave anyway?</span>
            <Button size="sm" variant="danger" onClick={() => blocker.proceed()}>
              Leave
            </Button>{' '}
            <Button size="sm" variant="secondary" onClick={() => blocker.reset()}>
              Stay
            </Button>
          </Alert>
        </div>
      )}
    </div>
  );
}

// --- Generic field rendering ------------------------------------------------------------------

function setIn(obj: unknown, path: (string | number)[], v: unknown): unknown {
  if (!path.length) return v;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head as number] = setIn(copy[head as number], rest, v);
    return copy;
  }
  const o = (obj ?? {}) as Json;
  return { ...o, [head]: setIn(o[head as string], rest, v) };
}

interface FieldsProps {
  fields: FieldDef[];
  value: Json;
  path: (string | number)[];
  errors: Record<string, string>;
  onChange: (path: (string | number)[], v: unknown) => void;
}

function Fields({ fields, value, path, errors, onChange }: FieldsProps) {
  const view = (f: FieldDef) =>
    // A section only groups the form: its fields read and write at this same level.
    f.kind === 'section' ? (
      <PageSection key={f.key} id={f.key} icon={f.icon} label={f.label}>
        <Fields fields={f.fields} value={value} path={path} errors={errors} onChange={onChange} />
      </PageSection>
    ) : (
      <FieldView
        key={f.key}
        def={f}
        value={value?.[f.key]}
        path={[...path, f.key]}
        errors={errors}
        onChange={onChange}
      />
    );
  // Runs of half-width fields share a row on wider screens.
  const rows: (FieldDef | FieldDef[])[] = [];
  for (const f of fields) {
    const last = rows.at(-1);
    if (f.kind === 'text' && f.half) {
      if (Array.isArray(last) && last.length < 2) last.push(f);
      else rows.push([f]);
    } else rows.push(f);
  }
  return (
    <>
      {rows.map((r) =>
        Array.isArray(r) ? (
          <div key={r.map((f) => f.key).join('-')} className="grid gap-4 sm:grid-cols-2">
            {r.map(view)}
          </div>
        ) : (
          view(r)
        ),
      )}
    </>
  );
}

function FieldView({
  def,
  value,
  path,
  errors,
  onChange,
}: {
  def: FieldDef;
  value: unknown;
  path: (string | number)[];
  errors: Record<string, string>;
  onChange: FieldsProps['onChange'];
}) {
  const id = path.join('.');
  const error = errors[id];
  switch (def.kind) {
    case 'text': {
      const Icon = def.icon;
      const control = def.rows ? (
        <textarea
          id={id}
          rows={def.rows}
          value={(value as string) ?? ''}
          placeholder={def.placeholder}
          aria-label={def.hideLabel ? def.label : undefined}
          aria-required={def.required || undefined}
          aria-invalid={!!error || undefined}
          onChange={(e) => onChange(path, e.target.value)}
          className={`block w-full rounded-md border px-3 py-2 text-base focus:outline-none focus:ring-2 sm:text-sm ${error ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-brand-navy focus:ring-brand-gold/40'}`}
        />
      ) : (
        <div className="relative">
          {Icon && (
            <Icon
              className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink"
              aria-hidden="true"
            />
          )}
          <Input
            id={id}
            type={def.type ?? 'text'}
            inputMode={def.type === 'tel' ? 'tel' : undefined}
            value={(value as string) ?? ''}
            placeholder={def.placeholder}
            aria-label={def.hideLabel ? def.label : undefined}
            aria-required={def.required || undefined}
            invalid={!!error}
            onChange={(e) => onChange(path, e.target.value)}
            className={Icon ? '!pl-10' : undefined}
          />
        </div>
      );
      if (def.hideLabel)
        return (
          <div className="space-y-1">
            {control}
            {error ? (
              <p className="text-xs text-red-600" role="alert">
                {error}
              </p>
            ) : (
              def.hint && <p className="text-xs text-ink-muted">{def.hint}</p>
            )}
          </div>
        );
      return (
        <Field label={def.label} htmlFor={id} error={error} hint={def.hint} required={def.required}>
          {control}
        </Field>
      );
    }
    case 'image':
      return (
        <ImageField
          label={def.label}
          hint={def.hint}
          value={(value as string | null) ?? null}
          error={error}
          onChange={(v) => onChange(path, v)}
        />
      );
    case 'icon':
      return (
        <Field label={def.label} htmlFor={id} error={error}>
          <div className="flex items-center gap-3">
            <SiteIconView
              icon={(value as SiteIcon) ?? 'star'}
              className="h-6 w-6 text-brand-gold"
            />
            <Select
              id={id}
              value={(value as string) ?? 'star'}
              onChange={(e) => onChange(path, e.target.value)}
              className="max-w-[220px]"
            >
              {SITE_ICONS.map((i) => (
                <option key={i} value={i}>
                  {i.replace('-', ' ')}
                </option>
              ))}
            </Select>
          </div>
        </Field>
      );
    case 'section':
    case 'tab':
      return null; // Rendered by Fields / the editor.
    case 'group':
      if (def.bare)
        return (
          <Fields
            fields={def.fields}
            value={(value as Json) ?? {}}
            path={path}
            errors={errors}
            onChange={onChange}
          />
        );
      return (
        <fieldset className="space-y-4 rounded-lg border border-gray-200 p-4">
          <legend className="px-1 text-sm font-semibold text-brand-navy">{def.label}</legend>
          <Fields
            fields={def.fields}
            value={(value as Json) ?? {}}
            path={path}
            errors={errors}
            onChange={onChange}
          />
        </fieldset>
      );
    case 'stringList': {
      const items = (value as string[]) ?? [];
      return (
        <ListShell
          compact
          label={def.label}
          error={error}
          canAdd={items.length < def.max}
          addLabel={`Add ${def.itemLabel.toLowerCase()}`}
          onAdd={() => onChange(path, [...items, ''])}
        >
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                aria-label={`${def.itemLabel} ${i + 1}`}
                value={item}
                invalid={!!errors[`${id}.${i}`]}
                onChange={(e) => onChange([...path, i], e.target.value)}
              />
              <ItemButtons
                index={i}
                count={items.length}
                onMove={(to) => onChange(path, move(items, i, to))}
                onRemove={() =>
                  onChange(
                    path,
                    items.filter((_, j) => j !== i),
                  )
                }
                label={def.itemLabel}
              />
            </div>
          ))}
        </ListShell>
      );
    }
    case 'list':
      return (
        <ListField
          def={def}
          items={(value as Json[]) ?? []}
          path={path}
          errors={errors}
          onChange={onChange}
        />
      );
  }
}

function move<T>(items: T[], from: number, to: number): T[] {
  const copy = [...items];
  const [it] = copy.splice(from, 1);
  copy.splice(to, 0, it);
  return copy;
}

function ListShell({
  label,
  count,
  error,
  canAdd,
  addLabel,
  onAdd,
  compact,
  children,
}: {
  label: string;
  /** Shown after the title, e.g. "Hero slides (2)". */
  count?: number;
  error?: string;
  canAdd: boolean;
  addLabel: string;
  onAdd: () => void;
  /** A small list inside a form (e.g. bullet points): plain title, add button underneath. */
  compact?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const add = (
    <Button
      size="sm"
      variant={compact ? 'secondary' : 'primary'}
      onClick={onAdd}
      className="shrink-0"
    >
      <Plus className="h-4 w-4" aria-hidden="true" /> {addLabel}
    </Button>
  );
  return (
    <div role="group" aria-labelledby={titleId} className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3
          id={titleId}
          className={
            compact
              ? 'text-sm font-semibold text-brand-navy'
              : 'text-[18px] font-bold text-brand-navy sm:text-xl'
          }
        >
          {label}
          {count !== undefined && ` (${count})`}
        </h3>
        {!compact && canAdd && add}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {children}
      {compact && canAdd && add}
    </div>
  );
}

/** Repeatable items as collapsible cards (first open), reordered by dragging the handle. */
function ListField({
  def,
  items,
  path,
  errors,
  onChange,
}: {
  def: Extract<FieldDef, { kind: 'list' }>;
  items: Json[];
  path: (string | number)[];
  errors: Record<string, string>;
  onChange: FieldsProps['onChange'];
}) {
  const id = path.join('.');
  const [open, setOpen] = useState<boolean[]>(() => items.map((_, i) => i === 0));
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasError = (i: number) => Object.keys(errors).some((k) => k.startsWith(`${id}.${i}.`));

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    onChange(path, move(items, from, to));
    setOpen((o) => move(o, from, to));
  };
  const remove = (i: number) => {
    onChange(
      path,
      items.filter((_, j) => j !== i),
    );
    setOpen((o) => o.filter((_, j) => j !== i));
  };
  /** Where the dragged item would land: the number of other items above the pointer. */
  const targetAt = (from: number, y: number) =>
    [...(listRef.current?.querySelectorAll(':scope > [data-item]') ?? [])].filter((el, j) => {
      if (j === from) return false;
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 < y;
    }).length;

  const handleProps = (i: number): HTMLAttributes<HTMLButtonElement> => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ from: i, to: i });
    },
    onPointerMove: (e) => {
      if (drag?.from === i) setDrag({ from: i, to: targetAt(i, e.clientY) });
    },
    onPointerUp: () => {
      if (drag) reorder(drag.from, drag.to);
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      reorder(i, e.key === 'ArrowUp' ? i - 1 : i + 1);
    },
  });

  return (
    <ListShell
      label={def.label}
      count={items.length}
      error={errors[id]}
      canAdd={items.length < def.max}
      addLabel={`Add ${def.itemLabel.toLowerCase()}`}
      onAdd={() => {
        onChange(path, [...items, def.newItem()]);
        setOpen((o) => [...o, true]);
      }}
    >
      <div ref={listRef} className="space-y-3">
        {items.map((item, i) => {
          const title = `${def.itemLabel} ${i + 1}`;
          const dropBefore =
            drag && drag.to !== drag.from && i === drag.to + (drag.to > drag.from ? 1 : 0);
          return (
            <Fragment key={i}>
              {dropBefore && <div className="h-1 rounded-full bg-brand-gold" aria-hidden="true" />}
              <ListItemCard
                id={`${id}-${i}`}
                title={title}
                open={open[i] || hasError(i)}
                onToggle={() => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))}
                enabled={def.toggleKey ? item[def.toggleKey] !== false : undefined}
                onEnabledChange={
                  def.toggleKey ? (v) => onChange([...path, i, def.toggleKey!], v) : undefined
                }
                handleProps={handleProps(i)}
                dragging={drag?.from === i}
              >
                <Fields
                  fields={def.fields}
                  value={item}
                  path={[...path, i]}
                  errors={errors}
                  onChange={onChange}
                />
                <div className="flex justify-end border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    aria-label={`Remove ${title}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove{' '}
                    {def.itemLabel.toLowerCase()}
                  </button>
                </div>
              </ListItemCard>
            </Fragment>
          );
        })}
        {drag && drag.to !== drag.from && drag.to === items.length - 1 && drag.to > drag.from && (
          <div className="h-1 rounded-full bg-brand-gold" aria-hidden="true" />
        )}
      </div>
    </ListShell>
  );
}

function ItemButtons({
  index,
  count,
  onMove,
  onRemove,
  label,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  label: string;
}) {
  const btn = 'rounded p-1.5 text-ink-muted hover:bg-gray-100 disabled:opacity-30';
  return (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        className={btn}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label={`Move ${label} ${index + 1} up`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={btn}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label={`Move ${label} ${index + 1} down`}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={`${btn} hover:text-red-600`}
        onClick={onRemove}
        aria-label={`Remove ${label} ${index + 1}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function ImageField({
  label,
  hint,
  value,
  error,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string | null;
  error?: string;
  onChange: (v: string | null) => void;
}) {
  const [picking, setPicking] = useState(false);
  const btn =
    'inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-[13.5px] font-medium text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy sm:px-3 sm:text-sm';
  return (
    <Field label={label} error={error}>
      <div className="flex items-start gap-2.5 sm:gap-4">
        {value ? (
          <img
            src={mediaUrl(value)}
            alt=""
            className="aspect-[3/2] w-24 shrink-0 rounded-lg border border-gray-200 object-cover sm:w-36"
          />
        ) : (
          <div className="flex aspect-[3/2] w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-surface text-gray-400 sm:w-36">
            <ImageIcon className="h-7 w-7" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <button type="button" className={btn} onClick={() => setPicking(true)}>
              <ImageIcon className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
              {value ? 'Change' : 'Choose image'}
            </button>
            {value && (
              <button type="button" className={btn} onClick={() => onChange(null)}>
                <Trash2 className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" /> Remove
              </button>
            )}
          </div>
          {hint && (
            <p className="flex items-start gap-1.5 text-[12.5px] text-ink-muted">
              <Info className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
              {hint}
            </p>
          )}
        </div>
      </div>
      {picking && (
        <MediaPicker
          open
          onClose={() => setPicking(false)}
          onSelect={(m) => {
            onChange(m.id);
            setPicking(false);
          }}
        />
      )}
    </Field>
  );
}
