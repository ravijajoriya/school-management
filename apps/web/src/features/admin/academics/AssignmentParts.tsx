import type { TeacherAssignmentItem } from '@school/shared';
import { ChevronDown, GraduationCap, Pencil, Trash2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { subjectLook } from './subject-look';

/**
 * One class's teacher assignments: a header with the number of sections, which opens to
 * section tabs (A, B…) and that section's subjects with their teachers (edit / remove).
 */
export function ClassAssignmentsCard({
  className: name,
  assignments,
  open,
  onToggle,
  onEdit,
  onRemove,
}: {
  className: string;
  assignments: TeacherAssignmentItem[];
  open: boolean;
  onToggle: () => void;
  onEdit?: (a: TeacherAssignmentItem) => void;
  onRemove?: (a: TeacherAssignmentItem) => void;
}) {
  const sections = [...new Map(assignments.map((a) => [a.section.id, a.section])).values()].sort(
    (a, b) => a.name.localeCompare(b.name),
  );
  const [picked, setPicked] = useState<string | null>(null);
  const current = sections.find((s) => s.id === picked) ?? sections[0];
  const rows = assignments
    .filter((a) => a.section.id === current?.id)
    .sort((a, b) => a.subject.name.localeCompare(b.subject.name));
  const panelId = `assign-${name.replace(/\W+/g, '-')}`;
  return (
    <li className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/50">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-3 p-3 text-left sm:p-4"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 text-[17px] font-bold text-brand-navy">{name}</span>
        <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[12.5px] font-semibold text-blue-800">
          {sections.length} section{sections.length === 1 ? '' : 's'}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-ink transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div id={panelId} className="border-t border-gray-100 bg-surface/60 p-2.5 sm:p-3">
          {sections.length > 1 && (
            <div
              role="tablist"
              aria-label={`${name} sections`}
              className="mb-2.5 flex flex-wrap gap-2"
            >
              {sections.map((s) => {
                const on = s.id === current?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setPicked(s.id)}
                    className={`min-w-14 rounded-lg px-4 py-1.5 text-[15px] font-bold transition-colors ${on ? 'bg-brand-navy text-white shadow-sm' : 'border border-gray-200 bg-white text-ink hover:border-brand-navy/40'}`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          )}
          <ul
            aria-label={`${name} – ${current?.name ?? ''} subjects`}
            className="divide-y divide-gray-100 rounded-lg border border-gray-100 bg-white"
          >
            {rows.map((a) => {
              const { icon: Icon, tone } = subjectLook(a.subject.name);
              return (
                <li key={a.id} className="flex items-center gap-2.5 px-2.5 py-2 sm:gap-3 sm:px-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[17px] font-semibold ${tone}`}
                    aria-hidden="true"
                  >
                    {typeof Icon === 'string' ? Icon : <Icon className="h-[18px] w-[18px]" />}
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                    <p className="text-[14.5px] font-semibold text-ink sm:w-56 sm:shrink-0">
                      {a.subject.name}
                    </p>
                    <p className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-ink-muted sm:text-sm">
                      <UserRound
                        className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="text-ink">{a.employee.fullName}</span>{' '}
                        <span className="whitespace-nowrap">({a.employee.employeeCode})</span>
                      </span>
                    </p>
                  </div>
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(a)}
                      aria-label={`Change teacher for ${a.subject.name} in ${name} ${a.section.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-gray-100 hover:text-brand-navy"
                    >
                      <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                    </button>
                  )}
                  {onRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(a)}
                      aria-label={`Remove ${a.employee.fullName} from ${a.subject.name} in ${name} ${a.section.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
}
