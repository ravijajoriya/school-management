import { CalendarDays, ChevronDown, GripVertical, type LucideIcon } from 'lucide-react';
import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { formatDateTime } from '@/lib/format';

/** A collapsible block of the page form: tinted heading with an icon, open by default. */
export function PageSection({
  id,
  icon: Icon,
  label,
  children,
}: {
  id: string;
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const panelId = `section-${id}`;
  return (
    <section aria-labelledby={`${panelId}-h`}>
      <h2 id={`${panelId}-h`}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center gap-3 rounded-lg bg-blue-50/80 px-3 py-2.5 text-left text-[16px] font-bold text-brand-navy hover:bg-blue-100/70 sm:px-4"
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">{label}</span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      {open && (
        <div id={panelId} className="space-y-4 px-1 pt-3 sm:px-2">
          {children}
        </div>
      )}
    </section>
  );
}

/** Where the page stands: live, saved draft or unsaved edits, and when it was last published. */
export function PublishStatus({
  state,
  publishedAt,
}: {
  state: 'live' | 'draft' | 'unsaved';
  publishedAt: string | null;
}) {
  const [label, strip, pill, dot] = {
    live: ['Live', 'bg-green-50/80', 'bg-green-100 text-green-800', 'bg-green-600'],
    draft: [
      'Draft differs from live site',
      'bg-amber-50/80',
      'bg-amber-100 text-amber-800',
      'bg-amber-500',
    ],
    unsaved: ['Unsaved edits', 'bg-amber-50/80', 'bg-amber-100 text-amber-800', 'bg-amber-500'],
  }[state];
  return (
    <div
      role="status"
      className={`mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl px-2.5 py-2.5 sm:gap-x-3 sm:px-3 ${strip}`}
    >
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${pill}`}
      >
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </span>
      <span className="text-[13px] text-ink-muted sm:text-[13.5px]">
        {publishedAt ? (
          <>
            <span
              className="mr-3 hidden h-4 w-px bg-gray-300 align-middle sm:inline-block"
              aria-hidden="true"
            />
            <CalendarDays
              className="mr-1.5 inline-block h-[18px] w-[18px] -translate-y-px text-ink"
              aria-hidden="true"
            />
            Last published {formatDateTime(publishedAt)}
          </>
        ) : (
          'Not published yet'
        )}
      </span>
    </div>
  );
}

/** Top-level parts of a page, one shown at a time; a red dot marks a part with errors. */
export function PageTabs({
  tabs,
  active,
  onChange,
  withErrors,
}: {
  tabs: { key: string; label: string; icon: LucideIcon }[];
  active: string;
  onChange: (key: string) => void;
  withErrors: Set<string>;
}) {
  return (
    <div
      role="tablist"
      aria-label="Page parts"
      className="mb-4 flex gap-1 rounded-xl border border-gray-200/80 bg-white p-1 shadow-sm shadow-gray-200/50"
    >
      {tabs.map(({ key, label, icon: Icon }) => {
        const on = key === active;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={on}
            aria-controls={`tabpanel-${key}`}
            onClick={() => onChange(key)}
            className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg border-b-[3px] px-1 pb-1.5 pt-2 text-[12.5px] transition-colors sm:flex-row sm:justify-center sm:gap-2 sm:px-3 sm:py-2.5 sm:text-[15px] ${on ? 'border-brand-navy bg-blue-50/70 font-semibold text-brand-navy' : 'border-transparent text-ink-muted hover:bg-surface hover:text-ink'}`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="max-w-full truncate">{label}</span>
            {withErrors.has(key) && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500">
                <span className="sr-only">(has errors)</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** An accessible on/off switch with a visible label. */
export function Switch({
  checked,
  onChange,
  label,
  srLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  /** Fuller name for screen readers, e.g. "Slide 2 enabled". */
  srLabel?: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[13.5px] text-ink sm:text-sm">
      <span aria-hidden={srLabel ? true : undefined}>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={srLabel}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-gold/60 ${checked ? 'bg-brand-navy' : 'bg-gray-300'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${checked ? 'left-[22px]' : 'left-0.5'}`}
        />
      </span>
    </label>
  );
}

/**
 * One item of a repeatable list: drag handle, name, optional on/off switch and a chevron;
 * opens to its fields.
 */
export function ListItemCard({
  id,
  title,
  open,
  onToggle,
  enabled,
  onEnabledChange,
  handleProps,
  dragging,
  children,
}: {
  /** Unique on the page; ties the header to its panel. */
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  enabled?: boolean;
  onEnabledChange?: (v: boolean) => void;
  handleProps: HTMLAttributes<HTMLButtonElement>;
  dragging?: boolean;
  children: ReactNode;
}) {
  const panelId = `item-${id}`;
  return (
    <div
      data-item
      className={`overflow-hidden rounded-xl border bg-white transition-shadow ${dragging ? 'border-brand-gold shadow-lg ring-2 ring-brand-gold/40' : 'border-gray-200'}`}
    >
      <div className="flex items-center gap-1.5 bg-blue-50/60 py-1.5 pl-1.5 pr-2 sm:gap-2 sm:pl-2 sm:pr-3">
        <button
          type="button"
          aria-label={`Reorder ${title} (drag, or use the arrow keys)`}
          className="flex h-9 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-ink-muted hover:bg-blue-100/70 hover:text-ink active:cursor-grabbing"
          {...handleProps}
        >
          <GripVertical className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="min-w-0 flex-1 truncate py-1.5 text-left text-[16px] font-bold text-brand-navy"
        >
          {title}
        </button>
        {onEnabledChange && (
          <Switch
            checked={enabled ?? true}
            onChange={onEnabledChange}
            label="Enabled"
            srLabel={`${title} enabled`}
          />
        )}
        <button
          type="button"
          onClick={onToggle}
          tabIndex={-1}
          aria-hidden="true"
          className="flex h-9 w-8 shrink-0 items-center justify-center text-ink"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (
        <div id={panelId} className="space-y-4 border-t border-gray-100 p-3 sm:p-4">
          {children}
        </div>
      )}
    </div>
  );
}
