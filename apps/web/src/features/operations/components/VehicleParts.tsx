import type { CrewMember, VehicleItem } from '@school/shared';
import {
  BellRing,
  Bus,
  CalendarDays,
  Car,
  CircleAlert,
  CircleCheck,
  CircleSlash,
  Clock,
  Pencil,
  ShieldCheck,
  UserRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from '@/lib/format';

const km = (n: number) => `${n.toLocaleString('en-IN')} km`;

type Tone = 'green' | 'amber' | 'red' | 'gray';
const PILL: Record<Tone, string> = {
  green: 'bg-green-50 text-green-800',
  amber: 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
  red: 'bg-red-50 text-red-700 ring-1 ring-red-100',
  gray: 'bg-gray-100 text-ink-muted',
};
const ICON: Record<Tone, string> = {
  green: 'fill-green-600 text-white',
  amber: 'text-amber-600',
  red: 'text-red-600',
  gray: 'text-ink-muted',
};

/** Status and alerts for a vehicle: active / inactive, crew, licence, renewals, service. */
function vehicleFlags(v: VehicleItem): { icon: LucideIcon; tone: Tone; label: string }[] {
  const flags: { icon: LucideIcon; tone: Tone; label: string }[] = [
    v.status === 'ACTIVE'
      ? { icon: CircleCheck, tone: 'green', label: 'Active' }
      : { icon: CircleSlash, tone: 'gray', label: 'Inactive' },
  ];
  if (v.crewMissing) flags.push({ icon: CircleAlert, tone: 'red', label: 'Crew missing' });
  if (v.driver && v.status === 'ACTIVE') {
    const s = v.driver.licenceStatus;
    if (s === 'EXPIRING') flags.push({ icon: Clock, tone: 'amber', label: 'Licence expiring' });
    if (s === 'EXPIRED') flags.push({ icon: CircleAlert, tone: 'red', label: 'Licence expired' });
    if (s === 'MISSING')
      flags.push({ icon: CircleAlert, tone: 'red', label: 'No licence on record' });
  }
  if (v.documentsDue) flags.push({ icon: BellRing, tone: 'amber', label: 'Renewal due' });
  if (v.serviceDue) flags.push({ icon: Wrench, tone: 'amber', label: 'Service due' });
  return flags;
}

function CrewCell({ label, person }: { label: string; person: CrewMember | null }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[12.5px] text-ink-muted">{label}</p>
        {person ? (
          <>
            <p className="text-[14.5px] font-semibold leading-snug break-words text-brand-navy">
              {person.fullName}
            </p>
            {person.phone && (
              <a
                href={`tel:${person.phone}`}
                className="relative z-[1] text-[13px] text-ink-muted hover:text-brand-navy hover:underline"
              >
                {person.phone}
              </a>
            )}
          </>
        ) : (
          <p className="text-[14.5px] font-semibold text-red-700">Not set</p>
        )}
      </div>
    </div>
  );
}

/**
 * One school vehicle: registration, type · seats, driver and conductor (tap a phone to call),
 * next service, insurance / permit dates and alerts. The card opens the vehicle's page;
 * `onEdit` shows the Edit button.
 */
export function VehicleCard({ vehicle: v, onEdit }: { vehicle: VehicleItem; onEdit?: () => void }) {
  const van = /van|car|jeep/i.test(v.vehicleType ?? '');
  const Icon = van ? Car : Bus;
  const flags = vehicleFlags(v);
  return (
    <li className="relative rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 transition-colors hover:border-brand-navy/30 sm:p-4">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${van ? 'bg-violet-100 text-indigo-800' : 'bg-blue-50 text-blue-700'}`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold leading-snug text-brand-navy">
            <Link
              to={`/admin/transport/vehicles/${v.id}`}
              className="after:absolute after:inset-0 after:rounded-xl hover:underline"
            >
              {v.registrationNumber}
            </Link>
          </h2>
          <p className="text-[13.5px] text-ink-muted">
            {[v.vehicleType, v.capacity ? `${v.capacity} seats` : null]
              .filter(Boolean)
              .join(' · ') || '—'}
          </p>
        </div>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${v.registrationNumber}`}
            className="relative z-[1] inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 pl-1">
        <CrewCell label="Driver" person={v.driver} />
        <div className="border-l border-gray-200 pl-3">
          <CrewCell label="Conductor" person={v.conductor} />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-surface p-2.5 sm:grid-cols-[1fr_1fr_auto] sm:gap-3 sm:p-3">
        <div className="flex min-w-0 items-start gap-2">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[12px] text-ink-muted">Next service</p>
            {v.nextServiceKm || v.nextServiceDate ? (
              <>
                {v.nextServiceKm && (
                  <p className="text-[13.5px] font-semibold text-brand-navy">
                    At {km(v.nextServiceKm)}
                  </p>
                )}
                {v.nextServiceDate && (
                  <p className="text-[12px] text-ink-muted">By {formatDate(v.nextServiceDate)}</p>
                )}
              </>
            ) : (
              <p className="text-[13.5px] text-ink-muted">No record</p>
            )}
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-2 border-l border-gray-200 pl-2 sm:pl-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[12px] text-ink-muted">Insurance</p>
            <p className="text-[13.5px] font-semibold text-brand-navy">
              {formatDate(v.insuranceExpiry)}
            </p>
            <p className="text-[12px] text-ink-muted">Permit {formatDate(v.permitExpiry)}</p>
          </div>
        </div>
        <ul
          className="col-span-2 flex flex-wrap items-start gap-1 border-t border-gray-200 pt-2 sm:col-span-1 sm:flex-col sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3"
          aria-label="Status"
        >
          {flags.map((f) => (
            <li
              key={f.label}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-medium sm:text-xs ${PILL[f.tone]}`}
            >
              <f.icon className={`h-3.5 w-3.5 shrink-0 ${ICON[f.tone]}`} aria-hidden="true" />
              {f.label}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** A form section with a tinted header band (icon + title) above its fields. */
export function FormSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/40">
      <h3 className="flex items-center gap-2.5 bg-blue-50/70 px-3.5 py-2.5 text-[15px] font-bold text-brand-navy sm:px-4">
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {title}
      </h3>
      <div className="p-3.5 sm:p-4">{children}</div>
    </section>
  );
}

/** Puts an icon (or a small badge / dot) inside the left of a field; the field needs `!pl-10`. */
export function FieldIcon({ lead, children }: { lead: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-ink">
        {lead}
      </span>
      {children}
    </div>
  );
}
