import type { ClassStructure, SectionItem } from '@school/shared';
import {
  BookOpen,
  Building2,
  ChevronDown,
  GraduationCap,
  ListOrdered,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';

/** Tile colours by stage: pre-primary blue, then a colour per class so neighbours differ. */
const TILES = [
  'bg-violet-50 text-violet-700',
  'bg-amber-50 text-amber-600',
  'bg-green-50 text-green-700',
  'bg-rose-50 text-rose-600',
  'bg-sky-50 text-sky-700',
];
const tileFor = (name: string, level: number) =>
  /nursery|lkg|ukg|pre/i.test(name) ? 'bg-blue-50 text-blue-700' : TILES[level % TILES.length];

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Users;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-3">
      <Icon className="h-[18px] w-[18px] shrink-0 text-ink sm:h-6 sm:w-6" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[16px] font-bold leading-tight text-brand-navy sm:text-[18px]">
          {value}
        </p>
        <p className="truncate text-[11.5px] text-ink-muted sm:text-[13px]">{label}</p>
      </div>
    </div>
  );
}

/**
 * One class in the structure: name and subjects; Subjects / + Section when allowed; opens to
 * its counts and a table of sections (teacher, room, students) with a ⋯ menu per section.
 */
export function ClassCard({
  cls: c,
  open,
  onToggle,
  onSubjects,
  onAddSection,
  onEditSection,
  onDeleteSection,
  onRollNumbers,
}: {
  cls: ClassStructure;
  open: boolean;
  onToggle: () => void;
  /** Omitted when the year is read-only. */
  onSubjects?: () => void;
  onAddSection?: () => void;
  onEditSection?: (s: SectionItem) => void;
  onDeleteSection?: (s: SectionItem) => void;
  onRollNumbers?: (s: SectionItem) => void;
}) {
  const name = c.class.name;
  const subjects = c.subjects.map((s) => s.subject.name).join(', ');
  const capacities = c.sections.map((s) => s.capacity).filter((n): n is number => n !== null);
  const capacity = capacities.length ? capacities.reduce((a, b) => a + b, 0) : '—';
  const enrolled = c.sections.reduce((n, s) => n + s.studentCount, 0);
  const menu = (s: SectionItem): RowMenuItem[] => [
    ...(onRollNumbers && s.studentCount
      ? [{ label: 'Roll numbers', icon: ListOrdered, onSelect: () => onRollNumbers(s) }]
      : []),
    ...(onEditSection
      ? [{ label: 'Edit section', icon: Pencil, onSelect: () => onEditSection(s) }]
      : []),
    ...(onDeleteSection
      ? [
          {
            label: 'Delete section',
            icon: Trash2,
            onSelect: () => onDeleteSection(s),
            danger: true,
          },
        ]
      : []),
  ];
  return (
    <li className="relative rounded-xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/50 has-[[aria-haspopup][aria-expanded=true]]:z-30">
      <div className="flex items-center gap-2 p-3 sm:gap-3 sm:p-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tileFor(name, c.class.levelOrder)}`}
        >
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`class-${c.class.id}`}
          className="min-w-0 flex-1 text-left"
        >
          <h2 className="text-[17px] font-bold leading-snug text-brand-navy">{name}</h2>
          <p
            className={`text-[12.5px] text-ink-muted sm:text-[13.5px] ${open ? '' : 'line-clamp-2'}`}
          >
            {subjects ? `Subjects: ${subjects}` : 'No subjects set'}
          </p>
        </button>
        {onSubjects && (
          <button
            type="button"
            onClick={onSubjects}
            aria-label={`Subjects for ${name}`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 text-sm font-medium text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy sm:px-3"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Subjects</span>
          </button>
        )}
        {onAddSection && !open && (
          <button
            type="button"
            onClick={onAddSection}
            aria-label={`Add section to ${name}`}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-brand-navy px-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-navy-light sm:px-3"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Section
          </button>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-hidden="true"
          tabIndex={-1}
          className="-mr-1 flex h-9 w-7 shrink-0 items-center justify-center text-ink"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <div id={`class-${c.class.id}`} className="px-3 pb-3 sm:px-4 sm:pb-4">
          <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-surface p-2.5 [&>*+*]:border-l [&>*+*]:border-gray-200 [&>*+*]:pl-1.5 sm:gap-3 sm:p-3 sm:[&>*+*]:pl-3">
            <Stat icon={Users} value={c.sections.length} label="Sections" />
            <Stat icon={GraduationCap} value={capacity} label="Capacity" />
            <Stat icon={Users} value={enrolled} label="Enrolments" />
            <Stat icon={BookOpen} value={c.subjects.length} label="Subjects" />
          </div>
          <div className="mb-2 mt-3 flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-bold text-brand-navy">Sections</h3>
            {onAddSection && (
              <button
                type="button"
                onClick={onAddSection}
                aria-label={`Add section to ${name}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Section
              </button>
            )}
          </div>
          {c.sections.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-center text-sm text-ink-muted">
              No sections yet.
            </p>
          ) : (
            <div className="rounded-lg border border-gray-200">
              <table data-fit className="w-full text-[13px] sm:text-sm">
                <thead className="bg-surface text-left [&_th:first-child]:rounded-tl-lg [&_th:last-child]:rounded-tr-lg text-[11px] uppercase tracking-wide text-ink-muted sm:text-xs">
                  <tr>
                    <th className="px-2 py-2 font-semibold sm:px-3">Section</th>
                    <th className="px-2 py-2 font-semibold sm:px-3">Class teacher</th>
                    <th className="px-2 py-2 font-semibold sm:px-3">Room</th>
                    <th className="px-2 py-2 font-semibold sm:px-3">Students</th>
                    <th className="w-9 px-1 py-2">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {c.sections.map((s) => {
                    const items = menu(s);
                    return (
                      <tr key={s.id}>
                        <td className="px-2 py-2.5 sm:px-3">
                          <span className="inline-flex h-7 min-w-8 items-center justify-center rounded-md bg-blue-50 px-2 font-bold text-brand-navy">
                            {s.name}
                          </span>
                          {!s.isActive && (
                            <span className="ml-1 text-[11px] text-ink-muted">inactive</span>
                          )}
                        </td>
                        <td className="px-2 py-2.5 sm:px-3">
                          <span className="flex items-center gap-1.5 text-ink">
                            <UserRound
                              className="hidden h-4 w-4 shrink-0 text-ink-muted sm:block"
                              aria-hidden="true"
                            />
                            {s.classTeacher?.fullName ?? '—'}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 sm:px-3">
                          <span className="flex items-center gap-1.5 text-ink">
                            <Building2
                              className="hidden h-4 w-4 shrink-0 text-ink-muted sm:block"
                              aria-hidden="true"
                            />
                            {s.roomLabel ?? '—'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 sm:px-3">
                          <span className="flex items-center gap-1.5 text-ink">
                            <Users
                              className="hidden h-4 w-4 shrink-0 text-ink-muted sm:block"
                              aria-hidden="true"
                            />
                            {s.studentCount}
                            {s.capacity ? ` / ${s.capacity}` : ''}
                          </span>
                        </td>
                        <td className="px-1 py-1.5 text-right">
                          {items.length > 0 && (
                            <RowMenu
                              label={`Actions for ${name} ${s.name}`}
                              items={items}
                              horizontal
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
