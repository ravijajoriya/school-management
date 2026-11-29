import {
  TIMETABLE_STATUS_LABELS,
  type TimetableListItem,
  type TimetableStatus,
} from '@school/shared';
import {
  Archive,
  Check,
  Clock,
  FilePen,
  GraduationCap,
  Layers,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { RowMenu } from '@/components/common/ListParts';
import { formatDate } from '@/lib/format';
import { toneFor } from '@/lib/list-tone';

const STATUS_LOOK: Record<TimetableStatus, [LucideIcon, string]> = {
  PUBLISHED: [Check, 'bg-green-100 text-green-700'],
  DRAFT: [Clock, 'bg-gray-100 text-gray-600'],
  ARCHIVED: [Archive, 'bg-slate-100 text-slate-600'],
};

export function TimetableStatusPill({ status }: { status: TimetableStatus }) {
  const [Icon, cls] = STATUS_LOOK[status];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold sm:text-xs ${cls}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {TIMETABLE_STATUS_LABELS[status]}
    </span>
  );
}

/** "From 1 Apr 2026", "1 Apr – 30 Sep 2026"-style line, or null when no dates are set. */
function effectiveLabel(t: Pick<TimetableListItem, 'effectiveFrom' | 'effectiveTo'>) {
  if (t.effectiveFrom && t.effectiveTo)
    return `${formatDate(t.effectiveFrom)} – ${formatDate(t.effectiveTo)}`;
  if (t.effectiveFrom) return `From ${formatDate(t.effectiveFrom)}`;
  if (t.effectiveTo) return `Until ${formatDate(t.effectiveTo)}`;
  return null;
}

/** One timetable row: section, name (opens the editor), periods / lessons, status, ⋮. */
export function TimetableRow({ timetable: t }: { timetable: TimetableListItem }) {
  const section = `${t.section.className} – ${t.section.sectionName}`;
  const effective = effectiveLabel(t);
  return (
    <tr
      aria-label={`${section} ${t.name}`}
      className="has-[[aria-expanded=true]]:relative has-[[aria-expanded=true]]:z-30"
    >
      <td className="px-2.5 py-2.5 sm:px-4 sm:py-3">
        <span className="flex items-center gap-2">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${toneFor(t.section.className)}`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[13px] font-bold text-brand-navy sm:text-sm">
            {section}
          </span>
        </span>
      </td>
      <td className="px-3 py-3 sm:px-4">
        <Link
          to={`/admin/timetables/${t.id}`}
          className="block min-w-[10rem] whitespace-normal text-[13px] font-semibold leading-snug text-ink hover:text-brand-navy hover:underline sm:text-sm"
        >
          {t.name}
        </Link>
        {effective && <span className="block text-xs text-ink-muted">{effective}</span>}
      </td>
      <td className="px-3 py-3 sm:px-4">
        <span className="flex items-center gap-2 text-[12.5px] leading-snug text-ink sm:text-[13px]">
          <Layers className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>
            {t.periods} period{t.periods === 1 ? '' : 's'}
            <span className="block text-ink-muted">{t.lessons} lessons/week</span>
          </span>
        </span>
      </td>
      <td className="px-3 py-3 sm:px-4">
        <TimetableStatusPill status={t.status} />
      </td>
      <td className="px-1 py-3 text-right">
        <RowMenu
          label={`Actions for ${section}`}
          items={[{ label: 'Open timetable', icon: FilePen, to: `/admin/timetables/${t.id}` }]}
        />
      </td>
    </tr>
  );
}

/** Count with an icon in a soft circle (Total / Published / Drafts). */
export function CountItem({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: LucideIcon;
  tone: string;
  value: number;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 px-1 text-center min-[400px]:flex-row min-[400px]:gap-3 min-[400px]:text-left sm:px-4">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12 ${tone}`}
      >
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight text-brand-navy sm:text-2xl">{value}</p>
        <p className="text-[11.5px] leading-tight text-ink sm:text-sm">{label}</p>
      </div>
    </div>
  );
}
