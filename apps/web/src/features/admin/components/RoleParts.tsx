import type { PermissionItem, RoleItem } from '@school/shared';
import {
  Award,
  BriefcaseBusiness,
  Bus,
  CalendarCheck,
  CalendarClock,
  CalendarOff,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Coins,
  Contact,
  Crown,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  Handshake,
  IdCard,
  KeyRound,
  MessageSquare,
  MessageSquareWarning,
  Package,
  Plus,
  ScrollText,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/*
 * Roles & Permissions palette (from the design brief): navy text #182447, secondary #596579,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, border #E4E7F2.
 */
const TEXT = 'text-[#182447]';
const MUTED = 'text-[#596579]';
const CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

export function RolesSurface({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${CARD} ${className}`}>{children}</div>;
}

/** Lavender banner: shield tile, title, description and a checklist illustration. */
export function RolesHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <ShieldCheck className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Roles &amp; Permissions
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            Roles group permissions. Users get the combined permissions of all their roles.
          </p>
        </div>
        <ChecklistSheet />
      </div>
    </div>
  );
}

function ChecklistSheet() {
  return (
    <svg
      viewBox="0 0 110 100"
      aria-hidden="true"
      className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-[4.5rem] sm:h-24 sm:w-28"
    >
      <path d="M12 74c-6-16-1-32 13-40-1 14-4 28-13 40z" fill="#C4B5FD" />
      <path d="M16 82c4-14 12-22 25-25-7 11-15 19-25 25z" fill="#A78BFA" />
      <rect
        x="32"
        y="16"
        width="62"
        height="70"
        rx="8"
        fill="#fff"
        stroke="#7C3AED"
        strokeWidth="3"
        transform="rotate(8 63 51)"
      />
      <g transform="rotate(8 63 51)" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx="46" cy="32" r="5" fill="#7C3AED" stroke="none" />
        <path d="M56 32h26" stroke="#C4B5FD" strokeWidth="4" />
        <path d="M41 50l4 4 7-8" stroke="#7C3AED" strokeWidth="3.4" />
        <path d="M58 50h24" stroke="#C4B5FD" strokeWidth="4" />
        <path d="M41 66l4 4 7-8" stroke="#7C3AED" strokeWidth="3.4" />
        <path d="M58 66h20" stroke="#C4B5FD" strokeWidth="4" />
      </g>
    </svg>
  );
}

/** Full-width purple "New Role" button (auto width from sm). */
export function NewRoleButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="mb-3 flex h-12 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] px-6 text-[16px] font-bold text-white shadow-lg shadow-[#7138D4]/25 transition hover:from-[#6330BF] hover:to-[#8445DC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] focus-visible:ring-offset-2 active:scale-[0.99] sm:mb-4 sm:w-auto"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#7138D4]">
        <Plus className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
      </span>
      New Role
    </button>
  );
}

function RoleIcon({ code }: { code: string }) {
  if (code === 'ADMIN')
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-500">
        <Crown className="h-6 w-6" aria-hidden="true" />
      </span>
    );
  if (code === 'TEACHER')
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FF] text-[#7138D4]">
        <GraduationCap className="h-6 w-6" aria-hidden="true" />
      </span>
    );
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#2459D6]">
      <BriefcaseBusiness className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}

/** The roles, one row each: icon, name, code, System tag and user count; the picked one is lit. */
export function RoleList({
  roles,
  selectedId,
  onSelect,
}: {
  roles: RoleItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className={`space-y-1 p-1.5 ${CARD}`} aria-label="Roles">
      {roles.map((role) => {
        const on = role.id === selectedId;
        return (
          <li key={role.id}>
            <button
              type="button"
              onClick={() => onSelect(role.id)}
              aria-pressed={on}
              className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] ${on ? 'bg-amber-50 ring-1 ring-amber-200' : 'hover:bg-[#F8F6FF]'}`}
            >
              <RoleIcon code={role.code} />
              <span className="min-w-0 flex-1">
                <span className={`block text-[16px] font-bold leading-tight ${TEXT}`}>
                  {role.name}
                </span>
                <span className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="max-w-full truncate rounded-full bg-[#EEF1F8] px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#182447]">
                    {role.code}
                  </span>
                  {role.isSystem && (
                    <span className="rounded-full bg-[#EAF1FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#2459D6]">
                      System
                    </span>
                  )}
                </span>
              </span>
              <span className={`flex shrink-0 items-center gap-1.5 text-[13.5px] ${MUTED}`}>
                <Users className="h-4 w-4" aria-hidden="true" />
                {role.userCount} user{role.userCount === 1 ? '' : 's'}
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#182447]" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Icon and colour per permission module; others fall back to a key. */
const MODULE_LOOK: Record<string, [string, LucideIcon, string]> = {
  academics: ['Academics', GraduationCap, 'bg-[#F1E8FF] text-[#7138D4]'],
  access_control: ['Roles & Permissions', ShieldCheck, 'bg-[#EAF1FF] text-[#2459D6]'],
  admissions: ['Admissions', FileText, 'bg-green-50 text-green-600'],
  attendance: ['Attendance', CalendarCheck, 'bg-orange-50 text-orange-500'],
  audit: ['Audit Logs', ScrollText, 'bg-slate-100 text-slate-600'],
  certificates: ['Certificates', Award, 'bg-amber-50 text-amber-600'],
  communication: ['Communication', MessageSquare, 'bg-sky-50 text-sky-600'],
  complaints: ['Complaints', MessageSquareWarning, 'bg-rose-50 text-rose-500'],
  data_import: ['Data Import', FileUp, 'bg-teal-50 text-teal-600'],
  exams: ['Exams', ClipboardCheck, 'bg-[#F1E8FF] text-[#7138D4]'],
  fees: ['Fees', Coins, 'bg-orange-50 text-orange-500'],
  id_cards: ['ID Cards', IdCard, 'bg-[#EAF1FF] text-[#2459D6]'],
  inventory: ['Inventory', Package, 'bg-teal-50 text-teal-600'],
  leave: ['Leave', CalendarOff, 'bg-rose-50 text-rose-500'],
  meetings: ['Meetings', Handshake, 'bg-green-50 text-green-600'],
  payroll: ['Payroll', Wallet, 'bg-amber-50 text-amber-600'],
  staff: ['Staff', Contact, 'bg-[#EAF1FF] text-[#2459D6]'],
  students: ['Students', Users, 'bg-[#F1E8FF] text-[#7138D4]'],
  timetable: ['Timetable', CalendarClock, 'bg-sky-50 text-sky-600'],
  transport: ['Transport', Bus, 'bg-[#EAF1FF] text-[#2459D6]'],
  users: ['Users', UserCog, 'bg-[#F1E8FF] text-[#7138D4]'],
  website: ['Website', Globe, 'bg-green-50 text-green-600'],
};

/** "data_import" → "Data import" for modules without a label. */
const prettify = (m: string) => m.charAt(0).toUpperCase() + m.slice(1).replace(/_/g, ' ');

function ModuleIcon({ module }: { module: string }) {
  const look = MODULE_LOOK[module];
  const tone = look?.[2] ?? 'bg-gray-100 text-gray-600';
  const cls = 'h-5 w-5';
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
      {look ? (
        <ModuleGlyph icon={look[1]} className={cls} />
      ) : (
        <KeyRound className={cls} aria-hidden="true" />
      )}
    </span>
  );
}

/** Renders a module's icon (looked up from a static table, not created during render). */
function ModuleGlyph({ icon: Icon, className }: { icon: LucideIcon; className: string }) {
  return <Icon className={className} aria-hidden="true" />;
}

const moduleLabel = (m: string) => MODULE_LOOK[m]?.[0] ?? prettify(m);

/**
 * One permission module: icon, name and how many of its permissions the role holds; opens to
 * a checkbox per permission with its description and key.
 */
export function PermissionModule({
  module,
  items,
  granted,
  editable,
  locked,
  open,
  onToggleOpen,
  onToggle,
}: {
  module: string;
  items: PermissionItem[];
  granted: Set<string>;
  editable: boolean;
  /** Every permission is on and can't change (Administrator). */
  locked: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onToggle: (code: string, on: boolean) => void;
}) {
  const panelId = `perm-${module}`;
  const on = locked ? items.length : items.filter((p) => granted.has(p.code)).length;
  return (
    <div className="rounded-2xl border border-[#E4E7F2] bg-white">
      <h3>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] sm:p-3"
        >
          <ModuleIcon module={module} />
          <span className="min-w-0 flex-1">
            <span className={`block text-[15.5px] font-bold leading-tight ${TEXT}`}>
              {moduleLabel(module)}
            </span>
            <span className={`block text-[13px] ${MUTED}`}>
              {items.length} permission{items.length === 1 ? '' : 's'}
              {!locked && (
                <span className={on ? 'font-semibold text-[#15803D]' : ''}> · {on} granted</span>
              )}
            </span>
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#182447] transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <fieldset
        id={panelId}
        hidden={!open}
        className="space-y-1 border-t border-[#EEF0F7] p-2.5 sm:p-3"
      >
        <legend className="sr-only">{moduleLabel(module)}</legend>
        {items.map((p) => {
          const checked = locked || granted.has(p.code);
          return (
            <label
              key={p.code}
              className={`flex min-h-11 items-start gap-3 rounded-xl px-2 py-2 transition-colors ${editable ? 'cursor-pointer hover:bg-[#F8F6FF]' : 'cursor-default'} ${checked && editable ? 'bg-[#F8F4FF]' : ''}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={!editable}
                onChange={(e) => onToggle(p.code, e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-gray-300 accent-[#7138D4] disabled:cursor-not-allowed"
              />
              <span className="min-w-0">
                <span className={`block text-[14.5px] leading-snug ${TEXT}`}>{p.name}</span>
                <span className={`block break-all font-mono text-[12px] ${MUTED}`}>{p.code}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
