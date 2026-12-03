import { PERMISSIONS, type HolidayItem } from '@school/shared';
import { CalendarDays, CalendarHeart, Clock, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Alert, Button, Card, EmptyState, Field, Input, Modal, PageSpinner } from '@/components/ui';
import { YearPicker } from '@/features/admin/components/YearPicker';
import { useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { useConfirm } from '@/lib/dialogs';
import { formatDate, todayIso } from '@/lib/format';
import { OpsPageHeader } from '@/features/operations/components/OpsParts';
import { useDeleteHoliday, useHolidays, useSaveHoliday } from './holidays-api';

const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' });
const dayName = (d: string) => weekday.format(new Date(`${d}T00:00:00Z`));

/**
 * School holiday calendar (Admin → Academics → Holidays). Teachers see these days faded on their
 * timetable, and attendance can't be marked on them.
 */
export function HolidaysPage() {
  const { can } = useAuth();
  const manage = can(PERMISSIONS.ACADEMICS_MANAGE);
  const { years, yearId, setYearId, year } = useYearSelection();
  const holidays = useHolidays({ academicYearId: yearId }, !!yearId);
  const remove = useDeleteHoliday();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<HolidayItem | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = todayIso();
  const closed = year?.status === 'CLOSED';
  const totalDays = holidays.data?.reduce((n, h) => n + h.days, 0) ?? 0;

  const onDelete = async (h: HolidayItem) => {
    const ok = await confirm({
      title: `Delete "${h.name}"?`,
      message: 'Teachers will be able to mark attendance on these days again.',
      confirmLabel: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    setError(null);
    try {
      await remove.mutateAsync(h.id);
    } catch (e) {
      setError(errorMessages(e)[0]);
    }
  };

  const count = holidays.data?.length ?? 0;
  return (
    <div className="max-w-4xl">
      <OpsPageHeader
        icon={CalendarDays}
        title="Holidays"
        description="School holidays for the year. Teachers see them faded on their timetable, and attendance isn't taken on these days. Sundays are always off."
      />
      <div className="mb-3 grid gap-2.5 sm:mb-4 sm:grid-cols-[minmax(0,20rem)_auto] sm:justify-between sm:gap-3">
        <div className="relative">
          <CalendarDays
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <YearPicker
            yearId={yearId}
            onChange={setYearId}
            years={years.data}
            className="w-full !pl-10"
          />
        </div>
        {manage && !closed && (
          <Button onClick={() => setEditing('new')} disabled={!yearId} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add holiday
          </Button>
        )}
      </div>
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {holidays.isLoading ? (
        <PageSpinner />
      ) : !count ? (
        <Card>
          <EmptyState
            icon={CalendarHeart}
            title="No holidays added yet"
            description="Add festival holidays, vacations and other days the school is closed."
          />
        </Card>
      ) : (
        <>
          <div className="mb-3 grid grid-cols-2 rounded-xl bg-blue-50/80 py-3 text-[15px] text-ink sm:mb-4">
            <p className="flex items-center justify-center gap-2.5">
              <CalendarDays className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
              {count} holiday{count === 1 ? '' : 's'}
            </p>
            <p className="flex items-center justify-center gap-2.5 border-l border-blue-200">
              <Clock className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
              {totalDays} day{totalDays === 1 ? '' : 's'}
            </p>
          </div>
          <ul className="space-y-3" aria-label="Holidays">
            {holidays.data!.map((h) => {
              const past = h.endDate < today;
              const now = h.startDate <= today && today <= h.endDate;
              return (
                <li
                  key={h.id}
                  className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50 sm:gap-4 sm:p-4"
                >
                  <span
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${past ? 'bg-gray-100 text-ink-muted' : 'bg-amber-50 text-amber-700'}`}
                  >
                    <span className="text-[11px] font-semibold uppercase leading-none">
                      {new Intl.DateTimeFormat('en-IN', {
                        month: 'short',
                        timeZone: 'UTC',
                      }).format(new Date(`${h.startDate}T00:00:00Z`))}
                    </span>
                    <span className="text-[22px] font-bold leading-tight">
                      {Number(h.startDate.slice(8))}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-bold leading-snug text-brand-navy">{h.name}</p>
                    <p className="text-[13px] text-ink-muted">
                      {h.days === 1
                        ? `${dayName(h.startDate)}, ${formatDate(h.startDate)}`
                        : `${dayName(h.startDate)} ${formatDate(h.startDate)} – ${dayName(h.endDate)} ${formatDate(h.endDate)}`}
                    </p>
                    {(past || now || h.days > 1) && (
                      <p className="mt-1.5 flex flex-wrap gap-1.5">
                        {now && (
                          <span className="rounded-full bg-brand-gold-light px-2.5 py-0.5 text-[12px] font-semibold text-brand-gold-dark">
                            Today
                          </span>
                        )}
                        {past && (
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[12px] font-medium text-ink-muted">
                            Past
                          </span>
                        )}
                        {h.days > 1 && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[12px] font-medium text-blue-800">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                            {h.days} days
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  {manage && !closed && (
                    <div className="flex shrink-0 items-center gap-1 self-stretch border-l border-gray-200 pl-2 sm:gap-2 sm:pl-3">
                      <button
                        type="button"
                        onClick={() => setEditing(h)}
                        aria-label={`Edit ${h.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-gray-100 hover:text-brand-navy"
                      >
                        <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(h)}
                        aria-label={`Delete ${h.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex items-center gap-2.5 rounded-xl bg-blue-50/80 px-3.5 py-3 text-[14px] text-ink sm:mt-4">
            <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
            {count} holiday{count === 1 ? '' : 's'} · {totalDays} day{totalDays === 1 ? '' : 's'} in{' '}
            {year?.name}
          </p>
        </>
      )}
      {editing && year && (
        <HolidayModal
          holiday={editing === 'new' ? null : editing}
          yearId={year.id}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function HolidayModal({
  holiday,
  yearId,
  onClose,
}: {
  holiday: HolidayItem | null;
  yearId: string;
  onClose: () => void;
}) {
  const save = useSaveHoliday();
  const [form, setForm] = useState({
    name: holiday?.name ?? '',
    startDate: holiday?.startDate ?? '',
    endDate: holiday?.endDate ?? '',
  });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setErrs({});
    setError(null);
    try {
      await save.mutateAsync({
        id: holiday?.id,
        academicYearId: yearId,
        name: form.name,
        startDate: form.startDate,
        endDate: form.endDate || form.startDate,
      });
      onClose();
    } catch (e) {
      const r = splitFieldErrors(e);
      setErrs(r.fields);
      setError(r.general[0] ?? null);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      icon={CalendarHeart}
      tone="gold"
      title={holiday ? `Edit ${holiday.name}` : 'Add holiday'}
      description="For a single day, leave the last day empty."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={save.isPending}>
            Save holiday
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Name" htmlFor="hol-name" error={errs.name} required>
          <Input
            id="hol-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Diwali break"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First day" htmlFor="hol-start" error={errs.startDate} required>
            <Input
              id="hol-start"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </Field>
          <Field label="Last day" htmlFor="hol-end" error={errs.endDate}>
            <Input
              id="hol-end"
              type="date"
              value={form.endDate}
              min={form.startDate || undefined}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}
