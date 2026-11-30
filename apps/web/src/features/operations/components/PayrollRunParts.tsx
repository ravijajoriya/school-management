import { formatRupees, type PayrollLineItem, type PayrollRecordItem } from '@school/shared';
import { ChevronDown, FileText, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { initials, toneFor } from '@/lib/list-tone';

/** "Dearness allowance (DA)" → "DA"; long names are shortened for the narrow columns. */
const shortName = (name: string) =>
  name.match(/\(([^)]+)\)/)?.[1] ?? name.replace(/^Professional\b/i, 'Prof.');

/** Up to five columns: the first lines as they are, the rest summed into "Others". */
function columns(lines: PayrollLineItem[]) {
  if (lines.length <= 5) return lines.map((l) => ({ ...l, label: shortName(l.name) }));
  const rest = lines.slice(4);
  return [
    ...lines.slice(0, 4).map((l) => ({ ...l, label: shortName(l.name) })),
    {
      salaryComponentId: 'others',
      name: rest.map((l) => l.name).join(', '),
      label: 'Others',
      componentType: rest.every((l) => l.componentType === 'DEDUCTION')
        ? ('DEDUCTION' as const)
        : ('EARNING' as const),
      amount: rest.reduce(
        (n, l) => n + (l.componentType === 'DEDUCTION' ? -l.amount : l.amount),
        0,
      ),
      notes: null,
    },
  ];
}

/**
 * One staff member on a payroll month: avatar, name, code · designation and net pay, the main
 * salary heads underneath (deductions in red), and the full breakdown with actions on demand.
 */
export function StaffPayCard({
  record: rec,
  onEdit,
  onRemove,
}: {
  record: PayrollRecordItem;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const name = rec.employee.fullName;
  const cols = columns(rec.lines);
  return (
    <li className="rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:p-4">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] font-semibold ${toneFor(name)}`}
          aria-hidden="true"
        >
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15.5px] font-bold leading-snug text-brand-navy">{name}</h2>
          <p className="text-[12.5px] text-ink-muted">
            {rec.employee.employeeCode} · {rec.employee.designation}
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-green-50 px-2.5 py-1 text-right sm:px-3">
          <p className="text-[11px] text-ink-muted">Net pay</p>
          <p className="text-[15px] font-bold text-green-800 sm:text-base">
            {formatRupees(rec.net)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={`${open ? 'Hide' : 'Show'} details for ${name}`}
          className="-mr-1 flex h-9 w-8 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-gray-100"
        >
          <ChevronDown
            className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {cols.length ? (
        <dl
          className="mt-3 grid border-t border-gray-100 pt-2.5 [&>*+*]:border-l [&>*+*]:border-gray-200 [&>*+*]:pl-2 sm:[&>*+*]:pl-3"
          style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
        >
          {cols.map((c) => (
            <div key={c.salaryComponentId} className="min-w-0">
              <dt className="truncate text-[11.5px] text-ink-muted sm:text-[12.5px]" title={c.name}>
                {c.label}
              </dt>
              <dd
                className={`truncate text-[13px] font-medium sm:text-sm ${c.componentType === 'DEDUCTION' ? 'text-red-700' : 'text-ink'}`}
              >
                {formatRupees(Math.abs(c.amount))}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 border-t border-gray-100 pt-2.5 text-[13px] text-ink-muted">
          No amounts entered
        </p>
      )}

      {open && (
        <div className="mt-3 rounded-lg bg-surface p-3">
          <ul className="space-y-1 text-[13px]">
            {rec.lines.map((l) => (
              <li key={l.salaryComponentId} className="flex justify-between gap-3">
                <span className="text-ink">{l.name}</span>
                <span className={l.componentType === 'DEDUCTION' ? 'text-red-700' : 'text-ink'}>
                  {l.componentType === 'DEDUCTION' ? '−' : ''}
                  {formatRupees(l.amount)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 grid grid-cols-3 gap-2 border-t border-gray-200 pt-2 text-[12.5px]">
            <div>
              <dt className="text-ink-muted">Gross</dt>
              <dd className="font-semibold text-ink">{formatRupees(rec.gross)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Deductions</dt>
              <dd className="font-semibold text-red-700">{formatRupees(rec.deductions)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Net pay</dt>
              <dd className="font-semibold text-green-800">{formatRupees(rec.net)}</dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                aria-label={`Edit ${name}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${name}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-sm hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
              </button>
            )}
            <Link
              to={`/admin/payroll/payslips/${rec.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-brand-navy shadow-sm hover:border-brand-navy/40"
            >
              <FileText className="h-4 w-4" aria-hidden="true" /> Payslip
            </Link>
          </div>
        </div>
      )}
    </li>
  );
}
