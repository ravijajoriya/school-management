import { LEAVE_STATUS_LABELS, LEAVE_TYPE_LABELS, type LeaveStatus } from '@school/shared';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router';
import { SectionCard } from '@/components/common/SectionCard';
import { Badge, PageSpinner } from '@/components/ui';
import { leaveDates, shortLeaveDates } from './format';
import { useLeaveRequests } from './leave-api';
import { LeaveStatusPill } from './LeaveReviewParts';

const STATUS_TONE: Record<LeaveStatus, 'amber' | 'green' | 'red' | 'gray'> = {
  PENDING: 'amber',
  APPROVED: 'green',
  REJECTED: 'red',
  CANCELLED: 'gray',
};

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{LEAVE_STATUS_LABELS[status]}</Badge>;
}

const ROW_TONE: Record<LeaveStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-600',
  APPROVED: 'bg-green-50 text-green-600',
  REJECTED: 'bg-red-50 text-red-600',
  CANCELLED: 'bg-gray-50 text-gray-500',
};

/** Leave history on a staff member's page (office). */
export function LeaveHistoryCard({ employeeId }: { employeeId: string }) {
  const list = useLeaveRequests({ employeeId, pageSize: 10 });
  return (
    <SectionCard
      icon={CalendarDays}
      title="Leave"
      tone="violet"
      actions={
        <Link
          to="/admin/leave"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy hover:underline sm:text-sm"
        >
          All requests <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {list.isLoading ? (
        <PageSpinner />
      ) : !list.data?.items.length ? (
        <p className="text-sm text-ink-muted">No leave requests.</p>
      ) : (
        <ul className="space-y-2">
          {list.data.items.map((l) => (
            <li
              key={l.id}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 ${ROW_TONE[l.status]}`}
            >
              <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-ink sm:text-sm">
                  {LEAVE_TYPE_LABELS[l.leaveType]}
                </p>
                <p className="text-[12px] text-ink-muted sm:text-[13px]">
                  <span title={leaveDates(l)}>{shortLeaveDates(l)}</span> ({l.days} day
                  {l.days === 1 ? '' : 's'})
                </p>
              </div>
              <LeaveStatusPill status={l.status} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
