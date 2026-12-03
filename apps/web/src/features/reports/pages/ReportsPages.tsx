import { PERMISSIONS, REPORT_EXPORTS, type ReportExportKey } from '@school/shared';
import {
  Bus,
  BusFront,
  CalendarCheck,
  CalendarRange,
  Coins,
  Contact,
  GraduationCap,
  MessageSquareWarning,
  Package,
  ReceiptText,
  Tag,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { EmptyState } from '@/components/ui';
import { useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { todayIso } from '@/lib/format';
import {
  AcademicYearSelect,
  ClassStrengthReport,
  DateInput,
  ReportDownloadCard,
  ReportsHero,
  ReportsInfoCard,
} from '../components/ReportsParts';
import { REPORT_CARD, REPORT_TONES } from '../components/reports-look';
import { useStrength } from '../reports-api';

const DESCRIPTION =
  'Download reports as CSV or Excel. Every download is recorded in the audit log. Printable documents (receipts, report cards, payslips, certificates) can be saved as PDF from their print buttons.';

/** Reports hub: class strength on screen, and every approved download in one place. */
export function ReportsPage() {
  const { can } = useAuth();
  const { years, yearId, setYearId } = useYearSelection();
  const today = todayIso();
  const monthStart = `${today.slice(0, 7)}-01`;
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [from, setFrom] = useState(monthStart);
  const [to, setTo] = useState(today);
  const strength = useStrength(yearId, can(PERMISSIONS.STUDENTS_READ) && !!yearId);

  const rows: {
    key: ReportExportKey;
    note?: string;
    icon: LucideIcon;
    tone: keyof typeof REPORT_TONES;
    params?: Record<string, string>;
    inputs?: ReactNode;
  }[] = [
    {
      key: 'students',
      note: 'All students with class, guardian and phone',
      icon: Users,
      tone: 'purple',
      params: { academicYearId: yearId },
    },
    {
      key: 'strength',
      note: 'Boys, girls, joiners, leavers and transport per section',
      icon: UsersRound,
      tone: 'purple',
      params: { academicYearId: yearId },
    },
    { key: 'staff', note: 'Every staff record with contact details', icon: Contact, tone: 'blue' },
    {
      key: 'attendance-daily',
      note: 'Attendance for one day',
      icon: CalendarCheck,
      tone: 'green',
      params: { date },
      inputs: <DateInput id="rp-date" label="Date" value={date} onChange={setDate} />,
    },
    {
      key: 'attendance-monthly',
      note: 'Attendance for one month',
      icon: CalendarRange,
      tone: 'green',
      params: { month },
      inputs: (
        <DateInput id="rp-month" label="Month" type="month" value={month} onChange={setMonth} />
      ),
    },
    {
      key: 'fee-dues',
      note: 'Billed, concessions, paid and balance per student',
      icon: Coins,
      tone: 'orange',
      params: { academicYearId: yearId },
    },
    {
      key: 'payments',
      note: 'Receipts in the selected period',
      icon: ReceiptText,
      tone: 'purple',
      params: { from, to },
    },
    {
      key: 'fee-concessions',
      note: 'Concessions, discounts, waivers and fines in the selected period',
      icon: Tag,
      tone: 'red',
      params: { from, to },
    },
    { key: 'inventory', note: 'Asset register', icon: Package, tone: 'teal' },
    { key: 'transport-riders', note: 'Students on each route today', icon: Bus, tone: 'blue' },
    {
      key: 'transport-vehicles',
      note: 'Vehicles with crew, renewal dates and next service',
      icon: BusFront,
      tone: 'blue',
    },
    { key: 'complaints', note: 'Complaint register', icon: MessageSquareWarning, tone: 'orange' },
    { key: 'enquiries', note: 'Admission enquiries', icon: GraduationCap, tone: 'purple' },
  ];
  const visible = rows.filter((r) => can(REPORT_EXPORTS[r.key].permission));
  const usesPeriod = visible.some((r) => r.key === 'payments' || r.key === 'fee-concessions');

  return (
    <div className="max-w-6xl">
      <ReportsHero description={DESCRIPTION} />
      <AcademicYearSelect yearId={yearId} onChange={setYearId} years={years.data} />

      {can(PERMISSIONS.STUDENTS_READ) && (
        <ClassStrengthReport report={strength.data} loading={strength.isLoading} yearId={yearId} />
      )}

      <section className={`p-3.5 sm:p-5 ${REPORT_CARD}`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[19px] font-bold text-[#142447] sm:text-xl">Downloads</h2>
          {visible.length > 0 && (
            <span className="rounded-full bg-[#F1E8FF] px-3 py-1 text-[13px] font-semibold text-[#7138D4]">
              {visible.length} report{visible.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
        {usesPeriod && (
          <fieldset className="mt-3 rounded-2xl bg-[#F5F6FF] p-3">
            <legend className="sr-only">Period for payments and concessions</legend>
            <p className="mb-2 text-[13px] text-[#53617A]">
              Period for <strong className="font-semibold text-[#142447]">Payments</strong> and{' '}
              <strong className="font-semibold text-[#142447]">Concessions</strong>
            </p>
            <div className="grid gap-2.5 min-[400px]:grid-cols-2 sm:max-w-md">
              <DateInput id="rp-from" label="Period from" value={from} onChange={setFrom} />
              <DateInput id="rp-to" label="Period to" value={to} onChange={setTo} />
            </div>
          </fieldset>
        )}
        {!visible.length ? (
          <EmptyState
            title="No reports available"
            description="Your role does not include any report permissions."
          />
        ) : (
          <ul className="mt-3 grid gap-2.5 sm:gap-3 lg:grid-cols-2" aria-label="Reports">
            {visible.map((r) => (
              <ReportDownloadCard
                key={r.key}
                report={r.key}
                title={REPORT_EXPORTS[r.key].label}
                note={r.note}
                icon={r.icon}
                tone={r.tone}
                params={r.params}
                inputs={r.inputs}
              />
            ))}
          </ul>
        )}
        <div className="mt-3 sm:mt-4">
          <ReportsInfoCard>
            Exam results, the payroll register and the class attendance register are downloaded from
            their own screens (Examinations → results, Payroll → month, Attendance → Class
            Register).
          </ReportsInfoCard>
        </div>
      </section>
    </div>
  );
}
