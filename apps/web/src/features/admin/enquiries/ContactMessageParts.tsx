import type { ContactMessageItem, ContactMessageStatus } from '@school/shared';
import { Archive, ArchiveRestore, CalendarDays, Check, Mail, Phone } from 'lucide-react';
import { useId } from 'react';
import { Button } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { initials } from '@/lib/list-tone';

/*
 * Contact Messages palette (from the design brief): navy text #142447, secondary #53617A,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, light blue #EAF1FF, border #E4E7F2.
 */

/** White card with the design's border and soft purple shadow. */
/** Purple Next button for the shared pagination. */
export const MSG_NEXT_BUTTON =
  'bg-gradient-to-r from-[#7138D4] to-[#9254E8] !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8] disabled:!from-[#A68AE0] disabled:!to-[#B79BEA]';

export const MSG_CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

/** Lavender banner: envelope tile, title and description, envelope illustration. */
export function ContactMessagesHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <Mail className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[20px] font-bold leading-tight tracking-tight text-[#142447] min-[400px]:text-[22px] sm:text-3xl">
            Contact Messages
          </h1>
          <p className="mt-1 text-[13.5px] leading-snug text-[#53617A] sm:text-base">
            Messages sent through the Contact page.
          </p>
        </div>
        <EnvelopeIllustration />
      </div>
    </div>
  );
}

function EnvelopeIllustration() {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      className="h-12 w-14 shrink-0 min-[400px]:h-16 min-[400px]:w-20 sm:h-20 sm:w-24"
    >
      <g stroke="#9254E8" strokeWidth="3.5" strokeLinecap="round">
        <path d="M6 30l9 4" />
        <path d="M14 12l6 9" />
      </g>
      <rect x="20" y="40" width="88" height="56" rx="9" fill="#7C3AED" />
      <rect x="33" y="10" width="62" height="56" rx="7" fill="#ffffff" />
      <g stroke="#A78BFA" strokeWidth="4" strokeLinecap="round">
        <path d="M43 24h42" />
        <path d="M43 34h36" />
        <path d="M43 44h26" />
      </g>
      <path d="M20 54l44 28 44-28v33a9 9 0 0 1-9 9H29a9 9 0 0 1-9-9z" fill="#9254E8" />
      <path d="M22 93l42-27 42 27" fill="#B794F6" opacity="0.75" />
    </svg>
  );
}

const STATUS_BADGE: Record<ContactMessageStatus, [string, string]> = {
  NEW: ['New', 'bg-[#FFF2D5] text-[#C58A13]'],
  READ: ['Read', 'bg-[#DCFCE7] text-[#15803D]'],
  ARCHIVED: ['Archived', 'bg-gray-100 text-[#53617A]'],
};

/** Purple or blue initials, picked from the name so a sender keeps the same colour. */
const AVATAR_TONES = ['bg-[#F1E8FF] text-[#7138D4]', 'bg-[#EAF1FF] text-[#2459D6]'] as const;
const avatarTone = (name: string) =>
  AVATAR_TONES[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % AVATAR_TONES.length];

/** "deepak@demo.local" that wraps after the "@" rather than mid-word. */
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

const PRIMARY =
  '!h-11 !rounded-xl !px-5 text-[15px] !font-semibold bg-gradient-to-r from-[#7138D4] to-[#9254E8] !text-white shadow-md !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8]';
const SECONDARY =
  '!h-11 !rounded-xl !px-5 text-[15px] !font-semibold !border-[#D9C8F7] !bg-white !text-[#142447] hover:!border-[#B99BEF] hover:!bg-[#F8F4FF] focus-visible:!ring-[#9254E8]';

/**
 * One contact message: sender with status, email, phone and when it came in, the message
 * itself, and the actions that make sense for its status.
 */
export function MessageCard({
  item: m,
  busy,
  onSetStatus,
}: {
  item: ContactMessageItem;
  /** The action in progress for this message, if any. */
  busy: ContactMessageStatus | null;
  onSetStatus: (status: ContactMessageStatus) => void;
}) {
  const nameId = useId();
  const [badge, badgeTone] = STATUS_BADGE[m.status];
  return (
    <li className={`${MSG_CARD} p-4 sm:p-5`}>
      <div className="flex items-start gap-3 sm:gap-4">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[19px] font-bold sm:h-16 sm:w-16 sm:text-[21px] ${avatarTone(m.fullName)}`}
          aria-hidden="true"
        >
          {initials(m.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              id={nameId}
              className="text-[17px] font-bold leading-tight text-[#142447] sm:text-lg"
            >
              {m.fullName}
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold sm:text-[13px] ${badgeTone}`}
            >
              {badge}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-[#53617A] sm:text-[15px]">
            <a
              href={`mailto:${m.email}`}
              className="inline-flex min-w-0 items-center gap-2 hover:text-[#7138D4]"
            >
              <Mail className="h-[18px] w-[18px] shrink-0 text-[#142447]" aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <Email value={m.email} />
              </span>
            </a>
            <a
              href={`tel:${m.phone}`}
              className="inline-flex items-center gap-2 whitespace-nowrap hover:text-[#7138D4]"
            >
              <Phone className="h-[18px] w-[18px] shrink-0 text-[#142447]" aria-hidden="true" />
              {m.phone}
            </a>
          </div>
          <p className="mt-1 flex items-center gap-2 text-[14px] text-[#53617A] sm:text-[15px]">
            <CalendarDays
              className="h-[18px] w-[18px] shrink-0 text-[#142447]"
              aria-hidden="true"
            />
            {formatDateTime(m.createdAt)}
          </p>
        </div>
      </div>
      <p className="mt-3 whitespace-pre-line rounded-2xl border border-[#EEF0FA] bg-[#F5F6FF] px-4 py-3 text-[15px] leading-relaxed text-[#142447] sm:text-base">
        {m.message}
      </p>
      {m.handledBy && (
        <p className="mt-2 text-[12.5px] text-[#53617A]">
          Handled by {m.handledBy.fullName} ·{' '}
          <span className="whitespace-nowrap">{formatDateTime(m.handledAt)}</span>
        </p>
      )}
      <div className="mt-3 grid gap-2.5 min-[360px]:flex min-[360px]:flex-wrap sm:gap-3">
        {m.status === 'NEW' && (
          <Button
            className={`min-w-[8.75rem] ${PRIMARY}`}
            loading={busy === 'READ'}
            disabled={!!busy}
            onClick={() => onSetStatus('READ')}
            aria-describedby={nameId}
          >
            {busy !== 'READ' && <Check className="h-5 w-5" aria-hidden="true" />} Mark read
          </Button>
        )}
        {m.status === 'ARCHIVED' ? (
          <Button
            variant="secondary"
            className={`min-w-[8.25rem] ${SECONDARY}`}
            loading={busy === 'READ'}
            disabled={!!busy}
            onClick={() => onSetStatus('READ')}
            aria-describedby={nameId}
          >
            {busy !== 'READ' && (
              <ArchiveRestore className="h-5 w-5 text-[#142447]" aria-hidden="true" />
            )}{' '}
            Restore
          </Button>
        ) : (
          <Button
            variant="secondary"
            className={`min-w-[8.25rem] ${SECONDARY}`}
            loading={busy === 'ARCHIVED'}
            disabled={!!busy}
            onClick={() => onSetStatus('ARCHIVED')}
            aria-describedby={nameId}
          >
            {busy !== 'ARCHIVED' && (
              <Archive className="h-5 w-5 text-[#142447]" aria-hidden="true" />
            )}{' '}
            Archive
          </Button>
        )}
      </div>
    </li>
  );
}
