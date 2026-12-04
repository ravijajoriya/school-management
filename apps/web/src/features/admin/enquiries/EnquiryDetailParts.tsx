import {
  ENQUIRY_SOURCE_LABELS,
  ENQUIRY_STATUS_LABELS,
  type EnquiryDetail,
  type EnquirySource,
  type EnquiryStatus,
} from '@school/shared';
import {
  Cake,
  CalendarDays,
  ChevronDown,
  CircleEllipsis,
  FileText,
  Footprints,
  Globe,
  GraduationCap,
  Mail,
  MessageCircleMore,
  Phone,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { formatDate, formatTime } from '@/lib/format';
import { initials } from '@/lib/list-tone';
import { STATUS_LOOK } from './enquiry-look';

/*
 * The enquiry detail page uses a violet palette (from the design): an indigo → violet → purple
 * hero, lavender section headings, violet icons and deep-indigo headings.
 */

/** White card with a faint lavender edge and shadow. */
export const CARD =
  'overflow-hidden rounded-2xl border border-violet-100/80 bg-white shadow-sm shadow-violet-200/40';
/** Deep-indigo heading text. */
const HEADING = 'text-indigo-950';
/** Inset, rounded lavender strip used for a section heading. */
const HEADING_STRIP =
  'relative m-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-violet-100/90 via-violet-50 to-violet-100/70';

const SOURCE_ICON: Record<EnquirySource, LucideIcon> = {
  WEBSITE: Globe,
  WALK_IN: Footprints,
  PHONE: Phone,
  REFERRAL: Users,
  OTHER: CircleEllipsis,
};

/** Solid status colours that read on the violet hero. */
const HERO_PILL: Record<EnquiryStatus, string> = {
  NEW: 'bg-amber-200 text-amber-900 [&>svg]:text-amber-600',
  CONTACTED: 'bg-sky-100 text-sky-900 [&>svg]:text-sky-600',
  VISIT_SCHEDULED: 'bg-white text-violet-800 [&>svg]:text-violet-600',
  ADMISSION_CONFIRMED: 'bg-emerald-100 text-emerald-900 [&>svg]:text-emerald-600',
  NOT_INTERESTED: 'bg-gray-100 text-gray-700 [&>svg]:text-gray-500',
  CLOSED: 'bg-green-100 text-green-900 [&>svg]:text-green-600',
};

/** A soft diagonal light band across a gradient panel. */
function Sheen({ className = '' }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute -top-1/2 h-[200%] w-1/3 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/15 to-white/0 ${className}`}
      aria-hidden="true"
    />
  );
}

/** "kiran@demo.local" that wraps after the "@" rather than mid-word. */
function Email({ value }: { value: string }) {
  const at = value.indexOf('@');
  if (at < 0) return <>{value}</>;
  return (
    <>
      {value.slice(0, at + 1)}
      <wbr />
      {value.slice(at + 1)}
    </>
  );
}

/** Violet header: initials, child's name, reference and status; class, when received and how. */
export function EnquiryHero({ enquiry: e }: { enquiry: EnquiryDetail }) {
  const SourceIcon = SOURCE_ICON[e.source];
  const StatusIcon = STATUS_LOOK[e.status].icon;
  return (
    <div className="relative mb-3 overflow-hidden rounded-2xl bg-gradient-to-tr from-indigo-500 via-violet-600 to-violet-400 p-3.5 text-white shadow-lg shadow-violet-500/30 sm:mb-4 sm:p-5">
      <Sheen className="left-[46%]" />
      <Sheen className="left-[74%] opacity-60" />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[19px] font-bold text-violet-700 ring-4 ring-white/20 sm:h-16 sm:w-16 sm:text-[22px]"
          aria-hidden="true"
        >
          {initials(e.studentName)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[21px] font-bold leading-tight sm:text-2xl">{e.studentName}</h1>
          <p className="mt-0.5 text-[13.5px] tracking-wide text-white/85 sm:text-sm">
            {e.referenceNumber}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1 text-[13px] font-semibold shadow-sm ${HERO_PILL[e.status]}`}
        >
          <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {ENQUIRY_STATUS_LABELS[e.status]}
        </span>
      </div>
      <div className="relative mt-3 flex items-center gap-2.5 text-[12.5px] text-white sm:mt-4 sm:gap-4 sm:text-sm">
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <GraduationCap className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {e.classSought.name}
        </span>
        <span className="h-8 w-px shrink-0 bg-white/30" aria-hidden="true" />
        <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none">
          <CalendarDays className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="leading-snug">
            <span className="sr-only sm:not-sr-only">Received </span>
            {formatDate(e.submittedAt)}
            <span className="sm:hidden">
              <br />
            </span>
            <span className="hidden sm:inline">, </span>
            {formatTime(e.submittedAt)}
          </span>
        </span>
        <span className="h-8 w-px shrink-0 bg-white/30" aria-hidden="true" />
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <SourceIcon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          via {ENQUIRY_SOURCE_LABELS[e.source]}
        </span>
      </div>
    </div>
  );
}

/** Lavender pill button with a violet edge (the page's main secondary action). */
export function SoftPillButton({
  icon: Icon,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2.5 rounded-full border border-violet-300 bg-gradient-to-r from-violet-100 via-white to-violet-100 px-6 py-2.5 text-[15.5px] font-bold text-indigo-950 shadow-md shadow-violet-300/40 transition hover:border-violet-400 hover:shadow-violet-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 active:scale-[0.98] ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0 text-violet-700" aria-hidden="true" />
      {children}
    </button>
  );
}

/** Violet focus ring for the page's inputs (instead of the app's gold), set on a wrapper. */
export const VIOLET_FOCUS =
  '[&_:is(input,select,textarea):focus]:!border-violet-500 [&_:is(input,select,textarea):focus]:!ring-violet-300/60';

/** Violet gradient classes for the page's primary button (on top of `Button`). */
export const VIOLET_BUTTON =
  'bg-gradient-to-r from-violet-500 to-violet-800 !text-white shadow-md !shadow-violet-500/30 hover:from-violet-600 hover:to-violet-900 focus-visible:!ring-violet-400';

function IconTile({ icon: Icon, tone }: { icon: LucideIcon; tone: string }) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${tone}`}
    >
      <Icon className="h-5 w-5 sm:h-[22px] sm:w-[22px]" aria-hidden="true" />
    </span>
  );
}

const LABEL = 'text-[13px] text-ink sm:text-sm';
const VALUE = `text-[15px] font-bold ${HEADING} sm:text-base`;

/** Parent, contact, class sought (and date of birth), and the parent's message. */
export function EnquiryDetailsCard({ enquiry: e }: { enquiry: EnquiryDetail }) {
  return (
    <div className={CARD}>
      <h2 className={`${HEADING_STRIP} flex items-center gap-3 px-2.5 py-2 sm:px-3`}>
        <Sheen className="left-[70%] via-white/50" />
        <IconTile icon={FileText} tone="relative bg-violet-200/60 text-violet-600" />
        <span className={`relative text-[17px] font-bold sm:text-lg ${HEADING}`}>Details</span>
      </h2>
      <div className="space-y-3 px-3.5 pb-3.5 pt-2 sm:px-4 sm:pb-4">
        <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 border-b border-gray-100 pb-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <IconTile icon={UserRound} tone="bg-blue-100/70 text-blue-600" />
            <div className="min-w-0">
              <p className={LABEL}>Parent</p>
              <p className={VALUE}>{e.guardianName}</p>
            </div>
          </div>
          <div className="min-w-0 space-y-2 border-l border-gray-100 pl-3">
            <a href={`tel:${e.phone}`} className="group flex min-w-0 items-center gap-2.5">
              <IconTile icon={Phone} tone="bg-green-100/80 text-green-600" />
              <span className="min-w-0">
                <span className={`block ${LABEL}`}>Contact</span>
                <span className={`block ${VALUE} group-hover:text-violet-700`}>{e.phone}</span>
              </span>
            </a>
            {e.email && (
              <a href={`mailto:${e.email}`} className="group flex min-w-0 items-center gap-2.5">
                <IconTile icon={Mail} tone="bg-violet-100 text-violet-600" />
                <span
                  className={`min-w-0 [overflow-wrap:anywhere] text-[14.5px] font-bold sm:text-[15px] ${HEADING} group-hover:text-violet-700`}
                >
                  <Email value={e.email} />
                </span>
              </a>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconTile icon={GraduationCap} tone="bg-amber-100 text-amber-500" />
            <div className="min-w-0">
              <p className={LABEL}>Class sought</p>
              <p className={VALUE}>{e.classSought.name}</p>
            </div>
          </div>
          {e.dateOfBirth && (
            <div className="flex min-w-0 items-center gap-2.5">
              <IconTile icon={Cake} tone="bg-rose-100/80 text-rose-500" />
              <div className="min-w-0">
                <p className={LABEL}>Date of birth</p>
                <p className={VALUE}>{formatDate(e.dateOfBirth)}</p>
              </div>
            </div>
          )}
        </div>
        {e.message && (
          <div className="flex items-start gap-3 rounded-xl bg-violet-100/60 p-3 sm:p-3.5">
            <IconTile icon={MessageCircleMore} tone="bg-violet-200/80 text-violet-700" />
            <div className="min-w-0">
              <p className="font-bold text-violet-700">Message</p>
              <p className="mt-0.5 whitespace-pre-line text-[14.5px] leading-relaxed text-ink">
                {e.message}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Lavender badge for a section heading (e.g. "Unassigned"). */
export function SectionBadge({ children }: { children: ReactNode }) {
  return (
    <span className="max-w-[9rem] shrink-0 truncate rounded-full bg-violet-100 px-3 py-0.5 text-[12.5px] font-medium text-violet-900/60 sm:text-[13px]">
      {children}
    </span>
  );
}

/**
 * A card whose heading opens and closes its body. The body stays in the page while closed
 * (hidden), so its fields keep their values.
 */
export function SectionCard({
  id,
  icon: Icon,
  title,
  badge,
  open,
  onToggle,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  /** Shown before the chevron, e.g. the assignee. */
  badge?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className={CARD}>
      <h2 className={open ? HEADING_STRIP : 'm-1.5'}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          className={`relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:px-3 ${open ? '' : 'hover:bg-violet-50/60'}`}
        >
          <Icon className="h-6 w-6 shrink-0 text-violet-600" aria-hidden="true" />
          <span className={`min-w-0 flex-1 text-[17px] font-bold sm:text-lg ${HEADING}`}>
            {title}
          </span>
          {badge}
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-ink transition-transform ${open ? 'rotate-180' : '-rotate-90'}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      <div id={`${id}-panel`} hidden={!open} className="px-3.5 pb-3.5 pt-2 sm:px-4 sm:pb-4">
        {children}
      </div>
    </div>
  );
}
