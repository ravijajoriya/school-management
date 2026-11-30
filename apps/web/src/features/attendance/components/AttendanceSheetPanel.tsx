import {
  ATTENDANCE_STATUS_LABELS,
  ATTENDANCE_STATUS_SHORT,
  ATTENDANCE_STATUSES,
  type AttendanceSheet,
  type AttendanceStatus,
} from '@school/shared';
import {
  ChevronRight,
  CircleCheck,
  Clock,
  History,
  Info,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Alert, Button, Card, EmptyState, Field, Input, PageSpinner } from '@/components/ui';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { formatDateTime, formatLongDate } from '@/lib/format';
import { useAttendanceSheet, useMarkAttendance } from '../attendance-api';

const STATUS_STYLE: Record<AttendanceStatus, string> = {
  PRESENT: 'peer-checked:bg-green-600 peer-checked:text-white peer-checked:border-green-600',
  ABSENT: 'peer-checked:bg-red-600 peer-checked:text-white peer-checked:border-red-600',
  LATE: 'peer-checked:bg-violet-600 peer-checked:text-white peer-checked:border-violet-600',
};

const COUNT_LOOK: Record<AttendanceStatus, [typeof Clock, string, string]> = {
  PRESENT: [UserCheck, 'bg-green-50', 'text-green-600'],
  ABSENT: [UserX, 'bg-red-50', 'text-red-600'],
  LATE: [Clock, 'bg-violet-50', 'text-violet-600'],
};

/** Loads the sheet for a section and date and shows the editor (or a read-only view). */
export function AttendanceSheetPanel({ sectionId, date }: { sectionId: string; date: string }) {
  const sheet = useAttendanceSheet(sectionId, date);
  const [saved, setSaved] = useState<string | null>(null);
  if (sheet.isLoading) return <PageSpinner />;
  if (sheet.isError || !sheet.data) return <Alert>{errorMessages(sheet.error)[0]}</Alert>;
  return (
    <>
      {saved && (
        <div className="mb-3 sm:mb-4">
          <Alert tone="success">{saved}</Alert>
        </div>
      )}
      {/* Remount on every refetch so the draft always starts from what is saved. */}
      <SheetEditor key={sheet.dataUpdatedAt} sheet={sheet.data} onSaved={setSaved} />
    </>
  );
}

type Draft = Record<string, { status: AttendanceStatus | null; remarks: string }>;

function SheetEditor({ sheet, onSaved }: { sheet: AttendanceSheet; onSaved: (m: string) => void }) {
  const mark = useMarkAttendance();
  const editable = sheet.canEdit;
  // Unmarked students start as Present on an editable sheet: the teacher only taps the exceptions.
  const [draft, setDraft] = useState<Draft>(() =>
    Object.fromEntries(
      sheet.rows.map((r) => [
        r.enrolmentId,
        { status: r.status ?? (editable ? 'PRESENT' : null), remarks: r.remarks ?? '' },
      ]),
    ),
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [reasonError, setReasonError] = useState<string | undefined>();
  const [openRow, setOpenRow] = useState<string | null>(null);

  const changes = useMemo(
    () =>
      sheet.rows.filter((r) => {
        const d = draft[r.enrolmentId];
        return (
          d.status && (d.status !== r.status || (d.remarks.trim() || null) !== (r.remarks ?? null))
        );
      }),
    [draft, sheet.rows],
  );
  const counts = ATTENDANCE_STATUSES.map(
    (st) => [st, Object.values(draft).filter((d) => d.status === st).length] as const,
  );
  const neverMarked = sheet.summary.marked === 0;
  const fullyMarked = sheet.summary.marked === sheet.summary.total;

  const set = (id: string, patch: Partial<Draft[string]>) =>
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  const save = async () => {
    setError(null);
    setReasonError(undefined);
    try {
      const res = await mark.mutateAsync({
        sectionId: sheet.section.id,
        date: sheet.date,
        entries: changes.map((r) => ({
          enrolmentId: r.enrolmentId,
          status: draft[r.enrolmentId].status!,
          remarks: draft[r.enrolmentId].remarks.trim() || undefined,
        })),
        correctionReason: sheet.requiresReason ? reason : undefined,
      });
      onSaved(
        [res.created && `${res.created} marked`, res.updated && `${res.updated} changed`]
          .filter(Boolean)
          .join(', ') +
          ` — ${sheet.section.className} ${sheet.section.sectionName}, ${formatLongDate(sheet.date)}.`,
      );
    } catch (e) {
      const { fields, general } = splitFieldErrors(e);
      setReasonError(fields.correctionReason);
      setError(
        general[0] ?? fields.entries ?? (fields.correctionReason ? null : errorMessages(e)[0]),
      );
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Section, date, teacher, counts */}
      <Card className="relative p-3.5 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-navy sm:h-12 sm:w-12">
            <Users className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="pr-28 text-lg font-bold leading-tight text-brand-navy sm:pr-36 sm:text-xl">
              {sheet.section.className} – {sheet.section.sectionName}
            </h2>
            <p className="text-[13px] text-ink sm:text-sm">{formatLongDate(sheet.date)}</p>
            <p className="text-[12.5px] text-ink-muted sm:text-sm">
              Class teacher:{' '}
              <span className="font-medium text-ink">
                {sheet.section.classTeacher?.fullName ?? 'not assigned'}
              </span>
            </p>
          </div>
          <span
            className={`absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold sm:right-5 sm:top-5 sm:text-xs ${
              neverMarked
                ? 'bg-amber-100 text-amber-800'
                : fullyMarked
                  ? 'bg-green-100 text-green-700'
                  : 'bg-amber-100 text-amber-800'
            }`}
          >
            {neverMarked
              ? 'Not marked yet'
              : `Marked ${sheet.summary.marked}/${sheet.summary.total}`}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3" aria-live="polite">
          {counts.map(([st, n]) => {
            const [Icon, bg, fg] = COUNT_LOOK[st];
            return (
              <div
                key={st}
                className={`flex items-center gap-2 rounded-xl p-2.5 sm:gap-3 sm:p-3 ${bg}`}
              >
                <Icon className={`h-6 w-6 shrink-0 ${fg}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[12px] text-ink sm:text-sm">{ATTENDANCE_STATUS_LABELS[st]}</p>
                  <p className="text-xl font-bold leading-tight text-brand-navy sm:text-2xl">{n}</p>
                </div>
              </div>
            );
          })}
        </div>
        {editable && sheet.rows.length > 0 && (
          <button
            type="button"
            onClick={() =>
              setDraft((d) =>
                Object.fromEntries(
                  Object.entries(d).map(([k, v]) => [k, { ...v, status: 'PRESENT' }]),
                ),
              )
            }
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-navy/60 bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-blue-50"
          >
            <UserCheck className="h-5 w-5" aria-hidden="true" /> Mark all present
          </button>
        )}
      </Card>

      {sheet.lockedReason && <InfoBanner>{sheet.lockedReason}</InfoBanner>}
      {editable && neverMarked && sheet.rows.length > 0 && (
        <InfoBanner>
          Everyone starts as Present — choose A or L for students who are absent or late, then
          submit.
        </InfoBanner>
      )}

      <Card className="overflow-hidden">
        {sheet.rows.length === 0 ? (
          <EmptyState title="No students in this section on this date" />
        ) : (
          <table data-fit className="w-full text-[13.5px] sm:text-sm">
            <thead className="bg-surface text-left text-[12px] text-ink sm:text-[13px]">
              <tr>
                <th className="w-10 py-2.5 pl-3 pr-1 text-center font-semibold sm:pl-4">#</th>
                <th className="px-2 py-2.5 font-semibold">Student</th>
                <th className="px-1 py-2.5 font-semibold">Attendance</th>
                <th className="w-8 pr-2">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            {sheet.rows.map((r) => {
              const d = draft[r.enrolmentId];
              const open = openRow === r.enrolmentId;
              const history = r.updatedBy
                ? `Changed by ${r.updatedBy}, ${formatDateTime(r.updatedAt)}`
                : r.markedBy
                  ? `Marked by ${r.markedBy}, ${formatDateTime(r.markedAt)}`
                  : null;
              return (
                <tbody key={r.enrolmentId} className="border-t border-gray-100">
                  <tr aria-label={r.fullName}>
                    <td className="py-2.5 pl-3 pr-1 text-center text-ink-muted sm:pl-4">
                      {r.rollNumber ?? '—'}
                    </td>
                    <td className="px-2 py-2.5">
                      <span className="block font-semibold leading-snug text-brand-navy">
                        {r.fullName}
                      </span>
                      {history && (
                        <span className="mt-0.5 flex items-start gap-1 text-[11px] leading-snug text-ink-muted">
                          <History className="mt-px h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            {history}
                            {r.correctionReason && ` — “${r.correctionReason}”`}
                          </span>
                        </span>
                      )}
                      {!open && d.remarks && (
                        <span className="mt-0.5 block truncate text-[11px] italic text-ink-muted">
                          {d.remarks}
                        </span>
                      )}
                    </td>
                    <td className="px-1 py-2.5">
                      <div
                        role="radiogroup"
                        aria-label={`Attendance for ${r.fullName}`}
                        className="flex gap-1 sm:gap-1.5"
                      >
                        {ATTENDANCE_STATUSES.map((st) => (
                          <label key={st} className="relative cursor-pointer">
                            <input
                              type="radio"
                              className="peer sr-only"
                              name={`att-${r.enrolmentId}`}
                              value={st}
                              checked={d.status === st}
                              disabled={!editable}
                              onChange={() => set(r.enrolmentId, { status: st })}
                              aria-label={ATTENDANCE_STATUS_LABELS[st]}
                            />
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-[13px] font-semibold text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand-gold peer-disabled:cursor-default sm:h-9 sm:w-10 ${STATUS_STYLE[st]}`}
                              aria-hidden="true"
                            >
                              {ATTENDANCE_STATUS_SHORT[st]}
                            </span>
                          </label>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 pr-2 text-right">
                      <button
                        type="button"
                        onClick={() => setOpenRow(open ? null : r.enrolmentId)}
                        aria-expanded={open}
                        aria-label={`Show remarks for ${r.fullName}`}
                        className="rounded-md p-1 text-ink hover:bg-gray-100"
                      >
                        <ChevronRight
                          className={`h-5 w-5 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr>
                      <td />
                      <td colSpan={3} className="pb-3 pl-2 pr-3 sm:pr-4">
                        {editable ? (
                          <Input
                            value={d.remarks}
                            onChange={(e) => set(r.enrolmentId, { remarks: e.target.value })}
                            aria-label={`Remarks for ${r.fullName}`}
                            placeholder="Remarks (optional), e.g. left early"
                            maxLength={255}
                            autoFocus
                          />
                        ) : (
                          <p className="text-[13px] text-ink-muted">{r.remarks || 'No remarks.'}</p>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              );
            })}
          </table>
        )}
      </Card>

      {editable && sheet.rows.length > 0 && (
        <div className="sticky -bottom-8 z-20 -mx-4 space-y-3 border-t border-gray-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:rounded-2xl sm:border sm:p-4 sm:shadow-sm">
          {error && <Alert>{error}</Alert>}
          {sheet.requiresReason && (
            <Field
              label="Reason for changing past attendance"
              htmlFor="att-reason"
              error={reasonError}
              hint="Saved with the change and in the audit log."
              required
            >
              <Input
                id="att-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Entered from the paper register"
              />
            </Field>
          )}
          <div className="flex items-center gap-3">
            <span className="flex-1 text-center text-sm text-ink sm:flex-none sm:text-right">
              {changes.length ? `${changes.length} to save` : 'No unsaved changes'}
            </span>
            <span className="h-8 w-px bg-gray-200" aria-hidden="true" />
            <Button
              onClick={save}
              loading={mark.isPending}
              disabled={!changes.length}
              className="flex-[1.6] gap-2 sm:ml-auto sm:flex-none"
            >
              <CircleCheck className="h-4 w-4" aria-hidden="true" />
              {neverMarked ? 'Submit attendance' : 'Save changes'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-blue-50 px-3.5 py-3 text-[13px] leading-snug text-brand-navy ring-1 ring-blue-100 sm:text-sm">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
