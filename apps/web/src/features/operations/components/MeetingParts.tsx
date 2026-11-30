import { MEETING_STATUS_LABELS, type MeetingItem, type MeetingStatus } from '@school/shared';
import { CalendarDays, GraduationCap, Pencil, Phone, UserRound, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';
import { formatDateTime } from '@/lib/format';

const PILL: Record<MeetingStatus, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-ink-muted',
};

function Person({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Users;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[12px] text-ink-muted">
        <Icon className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
        {label}
      </p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

/**
 * One parent–teacher meeting: when, class / venue, status, student, parent (tap to call) and
 * teacher, purpose and notes. `onUpdate` shows Update (or Notes); `menu` adds a ⋯ menu.
 */
export function MeetingCard({
  meeting: m,
  showTeacher = true,
  onUpdate,
  menu = [],
}: {
  meeting: MeetingItem;
  showTeacher?: boolean;
  onUpdate?: () => void;
  menu?: RowMenuItem[];
}) {
  const klass = `${m.student.className} – ${m.student.sectionName}`;
  const when = formatDateTime(m.meetingAt);
  return (
    <li className="relative rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 has-[[aria-expanded=true]]:z-30 sm:p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold leading-snug text-brand-navy sm:text-base">
            {when}
          </h2>
          <p className="text-[13.5px] text-ink-muted">
            {m.venue && m.venue !== `${m.student.className} ${m.student.sectionName}`
              ? `${klass} · ${m.venue}`
              : klass}
          </p>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-semibold sm:px-2.5 sm:text-[12.5px] ${PILL[m.status]}`}
        >
          {MEETING_STATUS_LABELS[m.status]}
        </span>
      </div>

      <div
        className={`mt-3 grid gap-2 border-t border-gray-100 pt-3 [&>*+*]:border-l [&>*+*]:border-gray-200 [&>*+*]:pl-2 sm:gap-3 sm:[&>*+*]:pl-3 ${showTeacher ? 'grid-cols-3' : 'grid-cols-2'}`}
      >
        <Person icon={UserRound} label="Student">
          <p className="text-[14px] font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
            {m.student.fullName}
          </p>
        </Person>
        <Person icon={Users} label="Parent">
          {m.guardian ? (
            <>
              <p className="text-[14px] font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
                {m.guardian.fullName}
              </p>
              <a
                href={`tel:${m.guardian.phone}`}
                className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] text-ink-muted hover:text-brand-navy hover:underline"
              >
                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                {m.guardian.phone}
              </a>
            </>
          ) : (
            <p className="text-[14px] text-ink-muted">—</p>
          )}
        </Person>
        {showTeacher && (
          <Person icon={GraduationCap} label="Teacher">
            <p className="text-[14px] font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
              {m.teacher.fullName}
            </p>
          </Person>
        )}
      </div>

      {(m.purpose || m.notes) && (
        <div className="mt-3 space-y-1 rounded-lg bg-surface px-3 py-2 text-[13px]">
          {m.purpose && (
            <p>
              <span className="text-ink-muted">Purpose: </span>
              <span className="text-ink">{m.purpose}</span>
            </p>
          )}
          {m.notes && (
            <p>
              <span className="text-ink-muted">Notes: </span>
              <span className="text-ink">{m.notes}</span>
            </p>
          )}
        </div>
      )}

      {(onUpdate || menu.length > 0) && (
        <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
          {onUpdate && (
            <button
              type="button"
              onClick={onUpdate}
              aria-label={`${m.status === 'SCHEDULED' ? 'Update' : 'Notes for'} meeting on ${when}`}
              className="inline-flex h-10 min-w-[7.5rem] items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-[15px] font-medium text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {m.status === 'SCHEDULED' ? 'Update' : 'Notes'}
            </button>
          )}
          {menu.length > 0 && <RowMenu label={`More for meeting on ${when}`} items={menu} boxed />}
        </div>
      )}
    </li>
  );
}
