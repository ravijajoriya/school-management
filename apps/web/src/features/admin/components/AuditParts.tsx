import type { AuditLogItem } from '@school/shared';
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Database,
  FileClock,
  FileSearch,
  Filter,
  KeyRound,
  LogIn,
  LogOut,
  MapPin,
  MonitorSmartphone,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useId, type FormEvent, type ReactNode } from 'react';
import { Button, Modal } from '@/components/ui';
import { formatDate, formatDateTime } from '@/lib/format';

/*
 * Audit Logs palette (from the design brief): navy text #182447, secondary #596579,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, border #E4E7F2.
 */
const TEXT = 'text-[#182447]';
const MUTED = 'text-[#596579]';
const CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

const ACTION_LABELS: Record<string, string> = {
  'auth.login_succeeded': 'Signed in',
  'auth.login_failed': 'Failed sign-in',
  'auth.logout': 'Signed out',
  'auth.refresh_token_reused': 'Suspicious session reuse',
  'auth.password_changed': 'Changed password',
  'user.created': 'User created',
  'user.updated': 'User updated',
  'user.roles_changed': 'User roles changed',
  'user.password_reset': 'Password reset by admin',
  'role.created': 'Role created',
  'role.updated': 'Role updated',
  'role.deleted': 'Role deleted',
  'role.permissions_changed': 'Role permissions changed',
};
/** Known actions get their label; others read "media.uploaded" → "Media uploaded". */
const actionLabel = (action: string) => {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  const words = action.replace(/[._]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const isAlert = (a: string) => a === 'auth.login_failed' || a === 'auth.refresh_token_reused';

/** Soft badge: red for failed / suspicious sign-ins, purple for sign-ins, blue for changes. */
export function ActionBadge({ action }: { action: string }) {
  const tone = isAlert(action)
    ? 'bg-red-50 text-red-700'
    : action.startsWith('auth.')
      ? 'bg-[#F1E8FF] text-[#7138D4]'
      : 'bg-[#EAF1FF] text-[#2459D6]';
  return (
    <span
      className={`inline-block max-w-full rounded-full px-2.5 py-0.5 text-[13px] font-semibold [overflow-wrap:anywhere] ${tone}`}
    >
      {actionLabel(action)}
    </span>
  );
}

function ActionIcon({ action }: { action: string }) {
  const tone = isAlert(action) ? 'bg-red-50 text-red-600' : 'bg-[#F1E8FF] text-[#7138D4]';
  const cls = 'h-[22px] w-[22px]';
  let icon: ReactNode;
  if (isAlert(action)) icon = <ShieldAlert className={cls} aria-hidden="true" />;
  else if (action === 'auth.login_succeeded') icon = <LogIn className={cls} aria-hidden="true" />;
  else if (action === 'auth.logout') icon = <LogOut className={cls} aria-hidden="true" />;
  else if (action.includes('password')) icon = <KeyRound className={cls} aria-hidden="true" />;
  else if (action.startsWith('user.')) icon = <UserCog className={cls} aria-hidden="true" />;
  else if (action.startsWith('role.')) icon = <ShieldCheck className={cls} aria-hidden="true" />;
  else icon = <FileClock className={cls} aria-hidden="true" />;
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tone}`}
    >
      {icon}
    </span>
  );
}

export function AuditSurface({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${CARD} ${className}`}>{children}</div>;
}

/** Lavender banner: magnifier-on-document tile, title, description and a checklist sheet. */
export function AuditHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <FileSearch className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Audit Logs
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            A permanent record of sign-ins and administrative changes. Entries cannot be edited or
            deleted.
          </p>
        </div>
        <svg
          viewBox="0 0 110 100"
          aria-hidden="true"
          className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-[4.5rem] sm:h-24 sm:w-28"
        >
          <path d="M10 80c-6-16-1-32 13-40-1 14-4 28-13 40z" fill="#C4B5FD" />
          <path d="M96 84c3-16-3-30-15-36 0 14 4 26 15 36z" fill="#DDD6FE" />
          <rect
            x="30"
            y="14"
            width="58"
            height="70"
            rx="8"
            fill="#fff"
            stroke="#7C3AED"
            strokeWidth="3"
            transform="rotate(8 59 49)"
          />
          <g transform="rotate(8 59 49)" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M40 32l4 4 7-8" stroke="#7C3AED" strokeWidth="3.4" />
            <path d="M57 32h22" stroke="#C4B5FD" strokeWidth="4" />
            <path d="M40 50l4 4 7-8" stroke="#7C3AED" strokeWidth="3.4" />
            <path d="M57 50h22" stroke="#C4B5FD" strokeWidth="4" />
            <path d="M40 68l4 4 7-8" stroke="#7C3AED" strokeWidth="3.4" />
            <path d="M57 68h16" stroke="#C4B5FD" strokeWidth="4" />
          </g>
        </svg>
      </div>
    </div>
  );
}

const FIELD =
  'block h-11 w-full min-w-0 rounded-xl border border-[#E4E7F2] bg-white pr-3 text-base text-[#182447] placeholder:text-gray-400 focus:border-[#9254E8] focus:outline-none focus:ring-2 focus:ring-[#9254E8]/30 sm:text-sm';
const PICKER =
  '[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0';

export interface AuditFilterValues {
  action: string;
  from: string;
  to: string;
}

/**
 * Action and date-range filters. Edits stay local until Apply (or Enter); Clear resets
 * everything. Collapsible, with a one-line summary of what is applied while closed.
 */
export function AuditFilters({
  draft,
  applied,
  open,
  onToggle,
  onChange,
  onApply,
  onClear,
}: {
  draft: AuditFilterValues;
  applied: AuditFilterValues;
  open: boolean;
  onToggle: () => void;
  onChange: (v: AuditFilterValues) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  const id = useId();
  const any = !!(
    draft.action ||
    draft.from ||
    draft.to ||
    applied.action ||
    applied.from ||
    applied.to
  );
  const summary = [
    applied.action && `“${applied.action}”`,
    applied.from && `from ${formatDate(applied.from)}`,
    applied.to && `to ${formatDate(applied.to)}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onApply();
  };
  return (
    <section className={`mb-3 p-3.5 sm:mb-4 sm:p-4 ${CARD}`} aria-labelledby={`${id}-h`}>
      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5 shrink-0 text-[#7138D4]" aria-hidden="true" />
        <h2 id={`${id}-h`} className={`mr-auto text-[17px] font-bold ${TEXT}`}>
          Filters
        </h2>
        {any && (
          <button
            type="button"
            onClick={onClear}
            className="h-10 rounded-lg px-2.5 text-[15px] font-semibold text-[#7138D4] hover:bg-[#F1E8FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
          >
            Clear
          </button>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-body`}
          aria-label={open ? 'Hide filters' : 'Show filters'}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#182447] hover:bg-[#F1E8FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
        >
          <ChevronDown
            className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
      {!open && summary && <p className={`mt-1 text-[13px] ${MUTED}`}>Showing {summary}</p>}
      <form id={`${id}-body`} hidden={!open} onSubmit={submit} className="mt-2 space-y-3">
        <div>
          <label htmlFor={`${id}-action`} className={`mb-1 block text-[14px] font-medium ${TEXT}`}>
            Action
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#596579]"
              aria-hidden="true"
            />
            <input
              id={`${id}-action`}
              type="search"
              placeholder="e.g. login, user, role"
              value={draft.action}
              onChange={(e) => onChange({ ...draft, action: e.target.value })}
              className={`${FIELD} pl-10`}
            />
          </div>
        </div>
        <div className="grid gap-3 min-[380px]:grid-cols-2 sm:max-w-md">
          {(
            [
              ['from', 'From'],
              ['to', 'To'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="min-w-0">
              <label
                htmlFor={`${id}-${key}`}
                className={`mb-1 block text-[14px] font-medium ${TEXT}`}
              >
                {label}
              </label>
              <div className="relative">
                <CalendarDays
                  className="pointer-events-none absolute left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7138D4]"
                  aria-hidden="true"
                />
                <input
                  id={`${id}-${key}`}
                  type="date"
                  value={draft[key]}
                  onChange={(e) => onChange({ ...draft, [key]: e.target.value })}
                  className={`${FIELD} !pr-1.5 pl-9 ${PICKER}`}
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] text-[16px] font-bold text-white shadow-md shadow-[#7138D4]/25 transition hover:from-[#6330BF] hover:to-[#8445DC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] focus-visible:ring-offset-2 active:scale-[0.99] sm:w-auto sm:px-8"
        >
          <Search className="h-5 w-5" aria-hidden="true" /> Apply Filters
        </button>
      </form>
    </section>
  );
}

function Line({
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
        <Icon className="h-[18px] w-[18px] text-[#596579]" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** One entry on a phone: action and time; who, which record and from where; Details. */
export function AuditCard({ log, onDetails }: { log: AuditLogItem; onDetails: () => void }) {
  const actionId = useId();
  return (
    <li className={`${CARD} p-3.5 sm:p-4`}>
      <div className="flex items-start gap-3">
        <ActionIcon action={log.action} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span id={actionId}>
              <ActionBadge action={log.action} />
            </span>
            <time dateTime={log.createdAt} className={`text-[13px] ${MUTED}`}>
              {formatDateTime(log.createdAt)}
            </time>
          </div>
          <dl className={`mt-2 space-y-1 text-[14px] ${TEXT}`}>
            <Line icon={UserRound} label="Who">
              {log.user?.fullName ?? <span className={MUTED}>System / unknown</span>}
            </Line>
            <Line icon={Database} label="Record">
              {log.entityType}
            </Line>
            <div className="flex items-center justify-between gap-2">
              <Line icon={MapPin} label="IP address">
                <span className="font-mono text-[13px]">{log.ipAddress ?? '—'}</span>
              </Line>
              <button
                type="button"
                onClick={onDetails}
                aria-describedby={actionId}
                className="-my-1 flex h-11 shrink-0 items-center gap-1 rounded-xl border border-[#D9C8F7] bg-white px-3.5 text-[14.5px] font-semibold text-[#7138D4] transition-colors hover:bg-[#F8F4FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
              >
                Details <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </dl>
        </div>
      </div>
    </li>
  );
}

function Json({ label, value }: { label: string; value: unknown }) {
  if (value == null) return null;
  return (
    <div className="min-w-0">
      <p className={`mb-1 text-[13px] font-semibold ${TEXT}`}>{label}</p>
      <pre className="max-h-64 overflow-auto rounded-xl bg-[#F5F5FF] p-3 text-[12px] leading-relaxed text-[#182447]">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function ActionValue({ log }: { log: AuditLogItem }) {
  return (
    <>
      {actionLabel(log.action)}{' '}
      <code className="ml-1 break-all text-[12px] text-[#596579]">{log.action}</code>
    </>
  );
}

function RecordValue({ log }: { log: AuditLogItem }) {
  return (
    <>
      {log.entityType}
      {log.entityId && (
        <code className="ml-1 break-all text-[12px] text-[#596579]">{log.entityId}</code>
      )}
    </>
  );
}

/** Everything recorded for one entry, read-only. A bottom sheet on phones. */
export function AuditDetails({ log, onClose }: { log: AuditLogItem; onClose: () => void }) {
  const rows: [string, ReactNode][] = [
    ['Action', <ActionValue key="action" log={log} />],
    ['When', formatDateTime(log.createdAt)],
    ['Who', log.user?.fullName ?? 'System / unknown'],
    ['Record', <RecordValue key="record" log={log} />],
    [
      'IP address',
      <code key="ip" className="text-[13px]">
        {log.ipAddress ?? '—'}
      </code>,
    ],
  ];
  if (log.reason) rows.push(['Reason', log.reason]);
  return (
    <Modal
      open
      onClose={onClose}
      title="Audit entry"
      description="Read-only: audit entries cannot be edited or deleted."
      icon={FileSearch}
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        <dl className="divide-y divide-[#EEF0F7] rounded-xl border border-[#E4E7F2]">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-2 px-3 py-2.5 text-[14px]">
              <dt className={MUTED}>{k}</dt>
              <dd className={`min-w-0 [overflow-wrap:anywhere] ${TEXT}`}>{v}</dd>
            </div>
          ))}
        </dl>
        {log.userAgent && (
          <p className={`flex items-start gap-2 text-[13px] ${MUTED}`}>
            <MonitorSmartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="[overflow-wrap:anywhere]">{log.userAgent}</span>
          </p>
        )}
        <Json label="Before" value={log.beforeJson} />
        <Json label="After" value={log.afterJson} />
        {log.beforeJson == null && log.afterJson == null && (
          <p className={`text-[13px] ${MUTED}`}>No before / after values were recorded.</p>
        )}
      </div>
    </Modal>
  );
}
