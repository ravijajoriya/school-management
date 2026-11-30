import type { CrewMember, RouteItem, TransportAssignmentItem } from '@school/shared';
import {
  Bus,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Pencil,
  UserRound,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from '@/lib/format';
import { initials } from '@/lib/list-tone';

const crewLine = (v: { driver: CrewMember | null; conductor: CrewMember | null }) =>
  [
    v.driver ? `Driver ${v.driver.fullName}` : 'No driver',
    v.conductor ? `Conductor ${v.conductor.fullName}` : 'No conductor',
  ].join(' · ');

/**
 * One bus route: name, vehicle and crew, its stops as a timeline (pick-up / drop · riders), how
 * many seats are taken, and a link to the printable route sheet. `onEdit` shows the pencil.
 */
export function RouteCard({ route: r, onEdit }: { route: RouteItem; onEdit?: () => void }) {
  const capacity = r.vehicle?.capacity ?? null;
  const full = capacity !== null && r.students >= capacity;
  return (
    <article
      aria-labelledby={`route-${r.id}`}
      className="flex flex-col rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:h-12 sm:w-12">
          <Bus className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`route-${r.id}`}
            className="text-[16px] font-bold leading-snug text-brand-navy sm:text-lg"
          >
            {r.name}
            {!r.isActive && (
              <span className="ml-2 inline-block rounded-full bg-gray-100 px-2 py-0.5 align-middle text-[11px] font-medium text-ink-muted">
                Inactive
              </span>
            )}
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-muted sm:text-sm">
            <Bus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {r.vehicle ? r.vehicle.registrationNumber : 'No vehicle'}
          </p>
          {r.vehicle && (
            <p className="mt-0.5 flex items-start gap-1.5 text-[12.5px] text-ink-muted sm:text-sm">
              <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {crewLine(r.vehicle)}
            </p>
          )}
        </div>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${r.name}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {r.stops.length ? (
        <ol className="mt-3 sm:mt-4" aria-label={`Stops on ${r.name}`}>
          {r.stops.map((s, i) => (
            <li key={s.id} className="flex items-stretch gap-3">
              <span className="relative flex w-4 shrink-0 justify-center" aria-hidden="true">
                {i > 0 && <span className="absolute top-0 h-1/2 w-0.5 bg-blue-600" />}
                {i < r.stops.length - 1 && (
                  <span className="absolute bottom-0 h-1/2 w-0.5 bg-blue-600" />
                )}
                <span className="relative z-[1] mt-auto mb-auto h-3.5 w-3.5 rounded-full border-2 border-blue-600 bg-white" />
              </span>
              <span className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1">
                <span className="min-w-0 text-[14px] text-ink sm:text-[15px]">
                  {s.sequenceNo}. {s.name}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12.5px] text-ink-muted sm:text-sm">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="inline-block min-w-[6.5rem] sm:min-w-[7.25rem]">
                    {s.pickupTime ?? '—'} / {s.dropTime ?? '—'} · {s.students}
                    <span className="sr-only"> {s.students === 1 ? 'student' : 'students'}</span>
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-[13px] text-ink-muted">No stops yet.</p>
      )}

      <div className="mt-auto pt-3 sm:pt-4">
        <div className="flex items-center gap-2 border-t border-gray-100 pt-3 sm:pt-4">
          <div
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 ${full ? 'bg-amber-50' : 'bg-green-50'}`}
          >
            <Users
              className={`h-6 w-6 shrink-0 ${full ? 'text-amber-600' : 'text-green-600'}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[15px] leading-tight text-ink sm:text-base">
                <strong className="font-bold">
                  {r.students}
                  {capacity !== null && ` / ${capacity}`}
                </strong>
                {capacity !== null && ' seats'}
              </p>
              <p className="text-[12px] text-ink-muted">
                {r.students === 1 ? 'Student' : 'Students'}
              </p>
            </div>
          </div>
          <span className="h-10 w-px shrink-0 bg-gray-200" aria-hidden="true" />
          <Link
            to={`/admin/transport/routes/${r.id}`}
            className="flex flex-1 items-center gap-2 rounded-lg px-2 py-2 text-[14px] font-medium text-brand-navy transition-colors hover:bg-brand-gold-light sm:text-[15px]"
          >
            <span className="flex flex-1 items-center justify-center gap-2">
              <FileText className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              Route sheet
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Transport page title: bus tile, title with the gold underline, description and actions. */
export function TransportHeader({
  description,
  actions,
}: {
  description: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-3 sm:mb-5">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy ring-1 ring-blue-100 sm:h-12 sm:w-12">
          <Bus className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-brand-navy sm:text-3xl">
            Transport
          </h1>
          <span
            className="mt-1.5 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-gold to-amber-400 sm:w-12"
            aria-hidden="true"
          />
        </div>
      </div>
      <p className="mt-2.5 text-[13px] leading-snug text-ink-muted sm:text-base">{description}</p>
      {actions && <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">{actions}</div>}
    </div>
  );
}

/** A student on school transport: class, route / stop, from and until; `onEnd` shows End. */
export function RiderCard({
  rider: a,
  onEnd,
}: {
  rider: TransportAssignmentItem;
  onEnd?: () => void;
}) {
  return (
    <li className="rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:p-4">
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[15px] font-semibold text-blue-700"
          aria-hidden="true"
        >
          {initials(a.student.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[16px] font-bold leading-snug text-brand-navy sm:text-base">
            {a.student.fullName}
          </h2>
          <p className="text-[13px] text-ink-muted">
            {a.student.className} – {a.student.sectionName} · {a.student.admissionNumber}
          </p>
          <p className="mt-0.5 flex items-start gap-1.5 text-[13px] text-ink-muted">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              {a.route.name}
              {a.stop && ` · ${a.stop.name}`}
            </span>
          </p>
        </div>
        {onEnd && (
          <button
            type="button"
            onClick={onEnd}
            aria-label={`End transport for ${a.student.fullName}`}
            className="shrink-0 rounded-lg border border-blue-300 bg-white px-4 py-1.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
          >
            End
          </button>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 border-t border-gray-100 pt-3">
        <div className="flex items-start gap-2.5 pl-1 sm:pl-2">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <div>
            <p className="text-[12.5px] text-ink-muted">From</p>
            <p className="text-[14px] text-ink">{formatDate(a.startDate)}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 border-l border-gray-200 pl-4 sm:pl-6">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <div>
            <p className="text-[12.5px] text-ink-muted">Until</p>
            {a.endDate ? (
              <p className="text-[14px] text-ink">{formatDate(a.endDate)}</p>
            ) : (
              <span className="mt-0.5 inline-block rounded-full bg-green-50 px-2.5 py-0.5 text-[13px] font-medium text-green-700">
                Ongoing
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
