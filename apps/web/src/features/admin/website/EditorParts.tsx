import { ChevronDown, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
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
      className={`mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl px-3 py-2.5 ${strip}`}
    >
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${pill}`}
      >
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </span>
      <span className="text-[13.5px] text-ink-muted">
        {publishedAt ? (
          <>
            <span
              className="mr-3 inline-block h-4 w-px bg-gray-300 align-middle"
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
