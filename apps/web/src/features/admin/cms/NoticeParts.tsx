import type { NoticeItem } from '@school/shared';
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { useId, type ButtonHTMLAttributes } from 'react';
import { formatDateTime } from '@/lib/format';

/*
 * Staff Notices palette (from the design brief): navy text #142447, secondary #53617A,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, border #E4E7F2.
 */
const TEXT = 'text-[#142447]';
const MUTED = 'text-[#53617A]';
const CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

/** Lavender banner: megaphone tile, title, description and a notice-sheet illustration. */
export function NoticesHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <Megaphone className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Staff Notices
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            Private notices shown on staff dashboards — never on the public website.
          </p>
        </div>
        <NoticeIllustration />
      </div>
    </div>
  );
}

function NoticeIllustration() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="h-14 w-14 shrink-0 min-[400px]:h-16 min-[400px]:w-16 sm:h-24 sm:w-24"
    >
      <g stroke="#9254E8" strokeWidth="3.5" strokeLinecap="round">
        <path d="M14 22l8 5" />
        <path d="M26 10l4 9" />
        <path d="M42 6l-1 10" />
      </g>
      <rect
        x="34"
        y="20"
        width="52"
        height="62"
        rx="8"
        fill="#C4B5FD"
        transform="rotate(8 60 51)"
      />
      <rect
        x="28"
        y="24"
        width="52"
        height="62"
        rx="8"
        fill="#fff"
        stroke="#7C3AED"
        strokeWidth="3"
        transform="rotate(8 54 55)"
      />
      <g stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" transform="rotate(8 54 55)">
        <path d="M38 42h32" />
        <path d="M38 53h32" />
        <path d="M38 64h22" />
      </g>
    </svg>
  );
}

/** Full-width purple "New Notice" button (auto width from sm). */
export function NewNoticeButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="mb-3 flex h-12 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] px-6 text-[16px] font-bold text-white shadow-lg shadow-[#7138D4]/25 transition hover:from-[#6330BF] hover:to-[#8445DC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] focus-visible:ring-offset-2 active:scale-[0.99] sm:mb-4 sm:w-auto"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#7138D4]">
        <Plus className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
      </span>
      New Notice
    </button>
  );
}

/** Showing, Scheduled (starts later) or Hidden (expired). */
export function NoticeStatusBadge({ item, now }: { item: NoticeItem; now: number }) {
  const scheduled = !item.isLive && !!item.publishAt && Date.parse(item.publishAt) > now;
  const [label, tone, dot] = item.isLive
    ? ['Showing', 'bg-[#DCFCE7] text-[#15803D]', 'bg-[#16A34A]']
    : scheduled
      ? ['Scheduled', 'bg-amber-50 text-amber-700', 'bg-amber-500']
      : ['Hidden', 'bg-[#FEF2F2] text-[#DC2626]', 'bg-[#DC2626]'];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold sm:text-[13px] ${tone}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

/** A small icon that hints at what the notice is about. */
function NoticeIcon({ title }: { title: string }) {
  const cls = 'h-[22px] w-[22px]';
  if (/meet|schedule|holiday|date|day\b/i.test(title))
    return <CalendarDays className={cls} aria-hidden="true" />;
  if (/paper|exam|submit|report|form/i.test(title))
    return <FileText className={cls} aria-hidden="true" />;
  return <ClipboardList className={cls} aria-hidden="true" />;
}

/**
 * One notice on a phone: icon, title and status; audience, when it was created and by whom;
 * Edit and Delete underneath.
 */
export function NoticeCard({
  item: n,
  audience,
  now,
  onEdit,
  onDelete,
  deleting,
}: {
  item: NoticeItem;
  audience: string;
  now: number;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const titleId = useId();
  return (
    <li className={CARD}>
      <div className="flex items-start gap-3 p-3.5 pb-3 sm:p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FF] text-[#7138D4] sm:h-12 sm:w-12">
          <NoticeIcon title={n.title} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
            <h2
              id={titleId}
              className={`min-w-[10rem] flex-1 text-[16.5px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-[17px] ${TEXT}`}
            >
              {n.title}
            </h2>
            <NoticeStatusBadge item={n} now={now} />
          </div>
          <dl className={`mt-2 space-y-1 text-[14px] ${TEXT}`}>
            <div className="flex items-center gap-2.5">
              <dt className="shrink-0">
                <Users className="h-[18px] w-[18px] text-[#53617A]" aria-hidden="true" />
                <span className="sr-only">For</span>
              </dt>
              <dd className="min-w-0">{audience}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <dt className="shrink-0">
                <CalendarDays className="h-[18px] w-[18px] text-[#53617A]" aria-hidden="true" />
                <span className="sr-only">Created</span>
              </dt>
              <dd className="min-w-0">{formatDateTime(n.createdAt)}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <dt className="shrink-0">
                <UserRound className="h-[18px] w-[18px] text-[#53617A]" aria-hidden="true" />
                <span className="sr-only">Created by</span>
              </dt>
              <dd className="min-w-0">{n.createdBy.fullName}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="mx-3.5 grid grid-cols-2 border-t border-[#EEF0F7] sm:mx-4">
        <button
          type="button"
          onClick={onEdit}
          aria-describedby={titleId}
          className="flex h-12 items-center justify-center gap-2 rounded-bl-[20px] text-[15px] font-semibold text-[#7138D4] transition-colors hover:bg-[#F8F4FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9254E8]"
        >
          <Pencil className="h-[18px] w-[18px]" aria-hidden="true" /> Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          aria-describedby={titleId}
          className="relative flex h-12 items-center justify-center gap-2 rounded-br-[20px] text-[15px] font-semibold text-[#DC2626] transition-colors before:absolute before:left-0 before:top-2.5 before:h-7 before:w-px before:bg-[#E4E7F2] hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400 disabled:opacity-50"
        >
          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" /> Delete
        </button>
      </div>
    </li>
  );
}

/** White card in the page's style (empty state, table, pagination). */
export function NoticeSurface({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`${CARD} ${className}`}>{children}</div>;
}
