import { EMPLOYMENT_TYPE_LABELS, type EmployeeDetail } from '@school/shared';
import {
  BookOpen,
  Briefcase,
  Building2,
  Cake,
  CalendarDays,
  CreditCard,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  Star,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SectionCard } from '@/components/common/SectionCard';
import { formatDate } from '@/lib/format';

/** Icon, small label and value (Basic information). */
function InfoItem({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 gap-2.5 py-1.5 sm:gap-3">
      <Icon className="mt-1 h-4 w-4 shrink-0 text-ink sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[11px] text-ink-muted sm:text-xs">{label}</dt>
        <dd className="break-words text-[13px] text-ink sm:text-sm">{children}</dd>
      </div>
    </div>
  );
}

/** Employee code, employment, phone, licence | department, joined, email, date of birth. */
export function BasicInfoCard({ employee: e }: { employee: EmployeeDetail }) {
  return (
    <SectionCard icon={UserRound} title="Basic Information">
      <dl className="grid grid-cols-2 gap-x-3 sm:gap-x-5">
        <div className="min-w-0">
          <InfoItem icon={IdCard} label="Employee Code">
            {e.employeeCode}
          </InfoItem>
          <InfoItem icon={Briefcase} label="Employment">
            {e.employmentType ? EMPLOYMENT_TYPE_LABELS[e.employmentType] : '—'}
          </InfoItem>
          <InfoItem icon={Phone} label="Phone">
            {e.phone ? (
              <a href={`tel:${e.phone}`} className="hover:text-brand-navy hover:underline">
                {e.phone}
              </a>
            ) : (
              '—'
            )}
          </InfoItem>
          {e.licenceNumber && (
            <InfoItem icon={CreditCard} label="Driving licence">
              {e.licenceNumber}
              <span className="block text-[11px] text-ink-muted sm:text-xs">
                valid until {formatDate(e.licenceExpiry)}
              </span>
            </InfoItem>
          )}
        </div>
        <div className="min-w-0 border-l border-gray-100 pl-3 sm:pl-5">
          <InfoItem icon={Building2} label="Department">
            {e.department ?? '—'}
          </InfoItem>
          <InfoItem icon={CalendarDays} label="Joined">
            {formatDate(e.joiningDate)}
          </InfoItem>
          <InfoItem icon={Mail} label="Email">
            {e.email ? (
              <a
                href={`mailto:${e.email}`}
                className="break-words hover:text-brand-navy hover:underline"
              >
                {/* Break before the @ rather than mid-word. */}
                {e.email.split('@')[0]}
                <wbr />@{e.email.split('@').slice(1).join('@')}
              </a>
            ) : (
              '—'
            )}
          </InfoItem>
          <InfoItem icon={Cake} label="Date of birth">
            {formatDate(e.dateOfBirth)}
          </InfoItem>
        </div>
      </dl>
    </SectionCard>
  );
}

/** Class-teacher role (highlighted) and subject assignments in the current year. */
export function ThisYearCard({ employee: e }: { employee: EmployeeDetail }) {
  const empty = !e.classTeacherOf.length && !e.assignments.length;
  return (
    <SectionCard icon={GraduationCap} title="This Year">
      {empty ? (
        <p className="text-sm text-ink-muted">No teaching assignments in the current year.</p>
      ) : (
        <ul className="space-y-0.5 border-l border-gray-200 pl-2 text-[13px] text-ink sm:text-sm">
          {e.classTeacherOf.map((c) => (
            <li
              key={`ct-${c}`}
              className="mb-1.5 flex items-center gap-2.5 rounded-lg bg-blue-50 px-2.5 py-1.5"
            >
              <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>
                Class teacher of <strong>{c}</strong>
              </span>
            </li>
          ))}
          {e.assignments.map((a, i) => (
            <li key={i} className="flex items-center gap-2.5 px-2.5 py-1">
              <BookOpen className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <span>
                {a.subject} — {a.sectionLabel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
