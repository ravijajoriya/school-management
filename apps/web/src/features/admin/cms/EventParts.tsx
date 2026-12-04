import type { EventItem, EventStatus } from '@school/shared';
import {
  CalendarDays,
  ClipboardList,
  FlaskConical,
  MapPin,
  Music,
  PartyPopper,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { useId, type ButtonHTMLAttributes } from 'react';
import { formatDateTime } from '@/lib/format';
import { endLabel } from './event-time';

/*
 * Events palette (from the design brief): navy #142653, text #182447, secondary #596579,
 * purple #7138D4, light purple #F1E8FF, border #E4E7F2.
 */
const TEXT = 'text-[#182447]';
const MUTED = 'text-[#596579]';

/** Lavender banner: calendar tile, title, description and a calendar illustration. */
export function EventsHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <CalendarDays className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Events
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            School events shown on the home page and the Events page.
          </p>
        </div>
        <svg
          viewBox="0 0 110 100"
          aria-hidden="true"
          className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-[4.5rem] sm:h-24 sm:w-28"
        >
          <ellipse cx="58" cy="78" rx="48" ry="16" fill="#DDD6FE" opacity="0.8" />
          <rect
            x="22"
            y="22"
            width="68"
            height="62"
            rx="10"
            fill="#fff"
            stroke="#DDD6FE"
            strokeWidth="2"
            transform="rotate(6 56 53)"
          />
          <g transform="rotate(6 56 53)">
            <path d="M22 32a10 10 0 0 1 10-10h48a10 10 0 0 1 10 10v8H22z" fill="#7C3AED" />
            <rect x="36" y="14" width="5" height="14" rx="2.5" fill="#4C1D95" />
            <rect x="70" y="14" width="5" height="14" rx="2.5" fill="#4C1D95" />
            <g fill="#C4B5FD">
              <rect x="30" y="48" width="12" height="9" rx="2" />
              <rect x="49" y="48" width="12" height="9" rx="2" />
              <rect x="68" y="48" width="12" height="9" rx="2" />
              <rect x="30" y="63" width="12" height="9" rx="2" />
              <rect x="49" y="63" width="12" height="9" rx="2" />
            </g>
            <rect x="68" y="63" width="12" height="9" rx="2" fill="#7C3AED" />
            <path
              d="M71 67.5l2 2 4-4"
              stroke="#fff"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

/** Navy "New event" button. */
export function NewEventButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="mb-3 flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#142653] px-6 text-[16px] font-semibold text-white shadow-md shadow-[#142653]/25 transition hover:bg-[#1d3570] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] focus-visible:ring-offset-2 active:scale-[0.99] max-[359px]:w-full sm:mb-4"
    >
      <Plus className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" /> New event
    </button>
  );
}

const STATUS: Record<EventStatus, [string, string]> = {
  PUBLISHED: ['Published', 'bg-[#DCFCE7] text-[#15803D]'],
  DRAFT: ['Draft', 'bg-gray-100 text-gray-600'],
  CANCELLED: ['Cancelled', 'bg-red-50 text-red-700'],
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const [label, tone] = STATUS[status];
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold sm:text-[13px] ${tone}`}
    >
      {label}
    </span>
  );
}

/** A picture that hints at the kind of event (no upload needed). */
function EventVisual({ title }: { title: string }) {
  const t = title.toLowerCase();
  const [tone, icon] = /sport|race|match|tournament|athlet|games|yoga/.test(t)
    ? ['bg-[#EAF1FF] text-amber-500', <Trophy key="i" className="h-9 w-9" aria-hidden="true" />]
    : /science|exhibition|lab|robot|olympiad|quiz/.test(t)
      ? [
          'bg-[#F1E8FF] text-[#7138D4]',
          <FlaskConical key="i" className="h-9 w-9" aria-hidden="true" />,
        ]
      : /music|dance|cultural|annual function|concert|drama/.test(t)
        ? ['bg-rose-50 text-rose-500', <Music key="i" className="h-9 w-9" aria-hidden="true" />]
        : /festival|celebrat|day$|holiday|diwali|holi|independence|republic/.test(t)
          ? [
              'bg-amber-50 text-amber-600',
              <PartyPopper key="i" className="h-9 w-9" aria-hidden="true" />,
            ]
          : /meeting|ptm|parent/.test(t)
            ? [
                'bg-green-50 text-green-600',
                <Users key="i" className="h-9 w-9" aria-hidden="true" />,
              ]
            : /exam|test|assessment/.test(t)
              ? [
                  'bg-sky-50 text-sky-600',
                  <ClipboardList key="i" className="h-9 w-9" aria-hidden="true" />,
                ]
              : [
                  'bg-[#F1E8FF] text-[#7138D4]',
                  <CalendarDays key="i" className="h-9 w-9" aria-hidden="true" />,
                ];
  return (
    <span
      className={`flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-2xl min-[380px]:h-20 min-[380px]:w-20 ${tone}`}
    >
      {icon}
    </span>
  );
}

/** One event on a phone: picture, title and status, when and where; Edit and Delete. */
export function EventCard({
  item: ev,
  onEdit,
  onDelete,
  deleting,
}: {
  item: EventItem;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const titleId = useId();
  return (
    <li className="rounded-[20px] border border-[#E6DDF8] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]">
      <div className="flex items-start gap-3 p-3.5 pb-3 sm:gap-4 sm:p-4">
        <EventVisual title={ev.title} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
            <h2
              id={titleId}
              className={`min-w-[9rem] flex-1 text-[17px] font-bold leading-snug [overflow-wrap:anywhere] ${TEXT}`}
            >
              {ev.title}
            </h2>
            <EventStatusBadge status={ev.status} />
          </div>
          <dl className={`mt-2 space-y-1.5 text-[14px] ${TEXT}`}>
            <div className="flex items-start gap-2.5">
              <dt className="shrink-0 pt-px">
                <CalendarDays className="h-[18px] w-[18px] text-[#596579]" aria-hidden="true" />
                <span className="sr-only">When</span>
              </dt>
              <dd className="min-w-0">
                {formatDateTime(ev.startsAt)}
                {ev.endsAt && (
                  <span className={`block text-[13px] ${MUTED}`}>
                    until {endLabel(ev.startsAt, ev.endsAt)}
                  </span>
                )}
              </dd>
            </div>
            <div className="flex items-start gap-2.5">
              <dt className="shrink-0 pt-px">
                <MapPin className="h-[18px] w-[18px] text-[#596579]" aria-hidden="true" />
                <span className="sr-only">Venue</span>
              </dt>
              <dd className={`min-w-0 [overflow-wrap:anywhere] ${ev.venue ? '' : MUTED}`}>
                {ev.venue ?? 'Venue not set'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="mx-3.5 flex justify-end border-t border-[#EEF0F7] py-1 sm:mx-4">
        <button
          type="button"
          onClick={onEdit}
          aria-describedby={titleId}
          className="flex h-11 items-center gap-2 rounded-lg px-3.5 text-[15px] font-semibold text-[#7138D4] hover:bg-[#F8F4FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
        >
          <Pencil className="h-[18px] w-[18px]" aria-hidden="true" /> Edit
        </button>
        <span className="my-2.5 w-px bg-[#E4E7F2]" aria-hidden="true" />
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          aria-describedby={titleId}
          className="flex h-11 items-center gap-2 rounded-lg px-3.5 text-[15px] font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-50"
        >
          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" /> Delete
        </button>
      </div>
    </li>
  );
}
