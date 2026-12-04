import type { SubjectItem } from '@school/shared';
import { CircleCheck, CircleSlash, Pencil } from 'lucide-react';
import { RowMenu } from '@/components/common/ListParts';
import { subjectLook } from './subject-look';

/** One subject: icon, name, code, not-in-use tag; Edit and a ⋯ menu when allowed. */
export function SubjectRow({
  subject: s,
  onEdit,
  onToggleActive,
}: {
  subject: SubjectItem;
  onEdit?: () => void;
  onToggleActive?: () => void;
}) {
  const { icon: Icon, tone } = subjectLook(s.name);
  return (
    <li className="relative flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white px-3 py-2.5 shadow-sm shadow-gray-200/40 has-[[aria-haspopup][aria-expanded=true]]:z-30 sm:px-4">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[19px] font-semibold ${tone}`}
        aria-hidden="true"
      >
        {typeof Icon === 'string' ? Icon : <Icon className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 sm:gap-x-2">
          <span className="text-[15px] font-bold text-brand-navy sm:text-[15.5px]">{s.name}</span>
          {s.code && (
            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium tracking-wide text-ink sm:px-2 sm:text-[11.5px]">
              {s.code}
            </span>
          )}
          {!s.isActive && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11.5px] font-medium text-amber-800">
              Not in use
            </span>
          )}
        </p>
        {s.description && <p className="text-[12.5px] text-ink-muted">{s.description}</p>}
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${s.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-gray-100 hover:text-brand-navy"
        >
          <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      )}
      {onToggleActive && (
        <RowMenu
          label={`More for ${s.name}`}
          horizontal
          items={[
            s.isActive
              ? { label: 'Mark not in use', icon: CircleSlash, onSelect: onToggleActive }
              : { label: 'Mark in use', icon: CircleCheck, onSelect: onToggleActive },
          ]}
        />
      )}
    </li>
  );
}
