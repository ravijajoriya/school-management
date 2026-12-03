import type { AnnouncementItem } from '@school/shared';
import {
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  Megaphone,
  Pencil,
  Snowflake,
  Sun,
  Trash2,
  Trophy,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { formatDate, formatDateTime } from '@/lib/format';

/** An icon that suits the announcement (drafts are always a grey document). */
function look(a: AnnouncementItem): [LucideIcon, string] {
  if (a.status !== 'PUBLISHED') return [FileText, 'bg-gray-100 text-ink-muted'];
  const t = a.title.toLowerCase();
  if (/winter|cold|fog/.test(t)) return [Snowflake, 'bg-sky-50 text-sky-600'];
  if (/summer|vacation|holiday|closed/.test(t)) return [Sun, 'bg-amber-50 text-amber-600'];
  if (/meeting|ptm|parent/.test(t)) return [CalendarDays, 'bg-green-50 text-green-700'];
  if (/exam|test|result/.test(t)) return [ClipboardList, 'bg-violet-50 text-violet-700'];
  if (/admission|enrol/.test(t)) return [GraduationCap, 'bg-blue-50 text-blue-700'];
  if (/sport|function|annual|competition/.test(t)) return [Trophy, 'bg-rose-50 text-rose-600'];
  return [Megaphone, 'bg-blue-50 text-blue-700'];
}

const STATUS_PILL = {
  DRAFT: ['Draft', 'bg-gray-100 text-ink-muted'],
  PUBLISHED: ['Published', 'bg-green-100 text-green-800'],
  ARCHIVED: ['Archived', 'bg-gray-100 text-ink-muted'],
} as const;

/** One announcement: icon, title, status / on-website pills, created, visibility; edit / delete. */
export function AnnouncementCard({
  item: a,
  onEdit,
  onDelete,
}: {
  item: AnnouncementItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [Icon, tone] = look(a);
  const [label, pill] = STATUS_PILL[a.status];
  return (
    <li className="flex items-start gap-2.5 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm shadow-gray-200/50 sm:gap-4 sm:p-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tone}`}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[16px] font-bold leading-snug text-brand-navy">
          {a.title}{' '}
          <span className="inline-flex flex-wrap gap-1.5 align-middle">
            <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${pill}`}>
              {label}
            </span>
            {a.isLive && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11.5px] font-semibold text-amber-800">
                On website
              </span>
            )}
          </span>
        </h2>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Created {formatDateTime(a.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {a.createdBy.fullName}
          </span>
        </p>
        {a.status === 'PUBLISHED' && a.publishAt && (
          <p className="mt-1 text-[12.5px] text-ink-muted">
            Visible from {formatDate(a.publishAt)}
            {a.expiresAt ? ` until ${formatDate(a.expiresAt)}` : ''}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center self-stretch border-l border-gray-200 pl-1 sm:gap-2 sm:pl-3">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${a.title}`}
          className="flex h-9 w-8 items-center justify-center rounded-lg text-ink sm:w-9 hover:bg-gray-100 hover:text-brand-navy"
        >
          <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${a.title}`}
          className="flex h-9 w-8 items-center justify-center rounded-lg text-ink sm:w-9 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
