import type { UserListItem, UserStatus } from '@school/shared';
import {
  CalendarDays,
  KeyRound,
  Mail,
  Phone,
  Plus,
  Tag,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';
import { USER_STATUS_LABEL, formatDateTime } from '@/lib/format';
import { initials } from '@/lib/list-tone';

/*
 * Users palette (from the design brief): navy text #142447, secondary #53617A,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, border #E4E7F2.
 */
const TEXT = 'text-[#142447]';
const MUTED = 'text-[#53617A]';
const CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

/** White card in the page's style. */
export function UsersSurface({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${CARD} ${className}`}>{children}</div>;
}

/** Lavender banner: users tile, title, description and an ID-card illustration. */
export function UsersHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <Users className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Users
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            Staff accounts that can sign in to the Admin and Teacher portals.
          </p>
        </div>
        <IdCardsIllustration />
      </div>
    </div>
  );
}

function IdCardsIllustration() {
  return (
    <svg
      viewBox="0 0 110 100"
      aria-hidden="true"
      className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-[4.5rem] sm:h-24 sm:w-28"
    >
      <g stroke="#9254E8" strokeWidth="3.5" strokeLinecap="round">
        <path d="M50 10l6 7" />
        <path d="M64 4l-1 9" />
      </g>
      <rect
        x="10"
        y="34"
        width="46"
        height="54"
        rx="7"
        fill="#EDE9FE"
        stroke="#C4B5FD"
        strokeWidth="2"
        transform="rotate(-6 33 61)"
      />
      <rect
        x="40"
        y="22"
        width="56"
        height="66"
        rx="8"
        fill="#fff"
        stroke="#7C3AED"
        strokeWidth="3"
        transform="rotate(6 68 55)"
      />
      <g transform="rotate(6 68 55)">
        <circle cx="68" cy="42" r="7" fill="#7C3AED" />
        <path d="M56 60c2-8 7-11 12-11s10 3 12 11z" fill="#7C3AED" />
        <g stroke="#C4B5FD" strokeWidth="3.5" strokeLinecap="round">
          <path d="M52 70h32" />
          <path d="M52 78h22" />
        </g>
      </g>
    </svg>
  );
}

/** Full-width purple "Add user" button (auto width from sm). */
export function AddUserButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="mb-3 flex h-12 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] px-6 text-[16px] font-bold text-white shadow-lg shadow-[#7138D4]/25 transition hover:from-[#6330BF] hover:to-[#8445DC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] focus-visible:ring-offset-2 active:scale-[0.99] sm:mb-4 sm:w-auto"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#7138D4]">
        <Plus className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
      </span>
      Add user
    </button>
  );
}

const STATUS_STYLE: Record<UserStatus, [string, string]> = {
  ACTIVE: ['bg-[#DCFCE7] text-[#15803D]', 'bg-[#16A34A]'],
  INACTIVE: ['bg-gray-100 text-gray-600', 'bg-gray-400'],
  LOCKED: ['bg-red-50 text-red-700', 'bg-red-500'],
};

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const [tone, dot] = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12.5px] font-semibold sm:text-[13px] ${tone}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      {USER_STATUS_LABEL[status]}
    </span>
  );
}

export function PasswordPendingBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[12.5px] font-semibold text-[#B45309] sm:text-[13px]">
      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
      Password change pending
    </span>
  );
}

/** Role chips: Administrator in purple, other roles in amber. */
export function RoleChips({ roles }: { roles: UserListItem['roles'] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {roles.map((r) => (
        <span
          key={r.id}
          className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold sm:text-[13px] ${r.code === 'ADMIN' ? 'bg-[#F1E8FF] text-[#7138D4]' : 'bg-[#FEF3C7] text-[#B45309]'}`}
        >
          {r.name}
        </span>
      ))}
    </span>
  );
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <dt className="shrink-0">
        <Icon className="h-[18px] w-[18px] text-[#53617A]" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

/** One account on a phone: initials, name, status and menu; contact, last sign-in and roles. */
export function UserCard({ user: u, actions }: { user: UserListItem; actions: RowMenuItem[] }) {
  const nameId = useId();
  return (
    <li
      className={`${CARD} relative p-3.5 has-[[aria-expanded=true]]:z-30 sm:p-4`}
      aria-labelledby={nameId}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F1E8FF] text-[17px] font-bold text-[#7138D4] min-[380px]:h-14 min-[380px]:w-14 min-[380px]:text-[19px]"
          aria-hidden="true"
        >
          {initials(u.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5 pt-1">
              <h2
                id={nameId}
                className={`mr-auto text-[17px] font-bold leading-tight [overflow-wrap:anywhere] ${TEXT}`}
              >
                {u.fullName}
              </h2>
              <UserStatusBadge status={u.status} />
            </div>
            {actions.length > 0 && (
              <div className="-mr-2 -mt-1 shrink-0">
                <RowMenu large label="User actions" items={actions} />
              </div>
            )}
          </div>
          {u.mustChangePassword && (
            <div className="mt-2">
              <PasswordPendingBadge />
            </div>
          )}
          <dl className={`mt-2.5 space-y-1.5 text-[14px] ${TEXT}`}>
            {u.email && (
              <Detail icon={Mail} label="Email">
                <span className="[overflow-wrap:anywhere]">{u.email}</span>
              </Detail>
            )}
            {u.phone && (
              <Detail icon={Phone} label="Phone">
                {u.phone}
              </Detail>
            )}
            <Detail icon={CalendarDays} label="Last sign-in">
              {u.lastLoginAt ? `Last sign-in: ${formatDateTime(u.lastLoginAt)}` : 'Never signed in'}
            </Detail>
            {u.roles.length > 0 && (
              <Detail icon={Tag} label="Roles">
                <RoleChips roles={u.roles} />
              </Detail>
            )}
          </dl>
        </div>
      </div>
    </li>
  );
}
