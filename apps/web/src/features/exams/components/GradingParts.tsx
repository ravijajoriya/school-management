import type { GradingScaleItem } from '@school/shared';
import { ChevronDown, GraduationCap, Layers, Lock, Pencil } from 'lucide-react';
import { useId, useState } from 'react';
import { Card } from '@/components/ui';

/** Grade pill on a scale: A green, B blue, C amber, D violet, anything else red. */
function BandPill({ grade }: { grade: string }) {
  const tone = /^A/i.test(grade)
    ? 'bg-green-100 text-green-800'
    : /^B/i.test(grade)
      ? 'bg-blue-100 text-blue-800'
      : /^C/i.test(grade)
        ? 'bg-amber-100 text-amber-800'
        : /^D/i.test(grade)
          ? 'bg-violet-100 text-violet-800'
          : 'bg-red-100 text-red-700';
  return (
    <span
      className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-0.5 text-[13px] font-bold sm:min-w-[3rem] sm:text-sm ${tone}`}
    >
      {grade}
    </span>
  );
}

function StatusPill({ scale: s }: { scale: GradingScaleItem }) {
  if (s.locked)
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11.5px] font-semibold text-ink sm:text-xs"
        title="Used by a finalised exam, so published results never change"
      >
        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Locked
      </span>
    );
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold sm:text-xs ${
        s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
      }`}
    >
      {s.isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

/** One scale: name, year · class, status; opens to its grade bands. */
export function ScaleCard({
  scale: s,
  defaultOpen,
  onEdit,
}: {
  scale: GradingScaleItem;
  defaultOpen: boolean;
  /** Shown for unlocked scales when the user may manage exams. */
  onEdit?: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <Card>
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center gap-3 rounded-xl p-3 text-left sm:p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-11 sm:w-11">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 block text-[15px] font-bold leading-snug text-brand-navy sm:text-base">
              {s.name}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-muted sm:text-[13px]">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {s.academicYear?.name ?? 'Any year'} · {s.class?.name ?? 'All classes'}
              </span>
            </span>
          </span>
          <StatusPill scale={s} />
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-ink transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      <div id={id} hidden={!open} className="px-3 pb-3 sm:px-4 sm:pb-4">
        <div className="overflow-hidden rounded-xl ring-1 ring-gray-100">
          <table data-fit className="w-full text-[13px] sm:text-sm">
            <thead className="bg-surface text-left text-[10.5px] uppercase tracking-wide text-ink-muted sm:text-xs">
              <tr>
                <th className="px-3 py-2 font-semibold">Grade</th>
                <th className="whitespace-nowrap px-2 py-2 font-semibold">Percentage range</th>
                <th className="px-2 py-2 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {s.bands.map((b) => (
                <tr key={b.gradeLabel}>
                  <td className="px-3 py-1.5">
                    <BandPill grade={b.gradeLabel} />
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-ink">
                    {b.minPercentage} – {b.maxPercentage}%
                  </td>
                  <td className="px-2 py-1.5 text-ink">{b.remark ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {onEdit && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-gray-50"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit scale
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}

/** An A+ sheet with ticks and a graduation cap (Grading Scales header). */
export function GradingIllustration() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="18" y="14" width="66" height="88" rx="9" fill="#1d4ed8" />
      <rect x="23" y="19" width="56" height="78" rx="5" fill="#ffffff" />
      <text x="28" y="40" fontSize="16" fontWeight="800" fill="#1d4ed8" fontFamily="inherit">
        A+
      </text>
      <rect x="52" y="30" width="20" height="3" rx="1.5" fill="#bfdbfe" />
      <rect x="52" y="36" width="14" height="3" rx="1.5" fill="#dbeafe" />
      {[52, 64, 76].map((y) => (
        <g key={y}>
          <circle cx="32" cy={y} r="4" fill="#22c55e" />
          <path
            d={`M30 ${y} l1.4 1.4 l2.6 -2.8`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y={y - 1.5} width="28" height="3" rx="1.5" fill="#cbd5e1" />
        </g>
      ))}
      <path d="M86 68l-28 11 28 11 28-11z" fill="#1e40af" />
      <path d="M72 86v10c0 4 6 7 14 7s14-3 14-7V86l-14 5z" fill="#1e3a8a" />
      <path d="M110 81v14" stroke="#f0a500" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="107.5" y="94" width="5" height="8" rx="1.5" fill="#f0a500" />
    </svg>
  );
}
