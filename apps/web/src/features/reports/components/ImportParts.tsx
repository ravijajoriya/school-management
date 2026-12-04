import {
  IMPORT_TYPE_LABELS,
  MAX_IMPORT_ROWS,
  type ImportColumn,
  type ImportHistoryItem,
  type ImportResult,
} from '@school/shared';
import {
  CheckCircle2,
  ChevronDown,
  CloudUpload,
  Database,
  FileSpreadsheet,
  History,
  Inbox,
  Layers,
  TriangleAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useState, type DragEvent, type ReactNode } from 'react';
import { formatDateTime } from '@/lib/format';
import { fileSize } from './import-file';
import { REPORT_CARD } from './reports-look';

/*
 * Import Data palette (from the design brief): navy text #142447, secondary #53617A,
 * purple #7138D4 → #9254E8, light purple #F1E8FF, light blue #EAF1FF, border #E4E7F2.
 */
const TEXT = 'text-[#142447]';
const MUTED = 'text-[#53617A]';
const ACCEPT =
  '.csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// --- Hero ---------------------------------------------------------------------------------------

export function ImportHero() {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[22px] bg-gradient-to-r from-[#F1E8FF] via-[#F3EEFF] to-[#EAF1FF] px-3.5 py-4 shadow-[0_8px_24px_-12px_rgba(113,56,212,0.28)] ring-1 ring-[#E9DEFC] sm:mb-4 sm:px-5 sm:py-5">
      <span
        className="pointer-events-none absolute -top-1/2 left-[55%] h-[200%] w-1/4 rotate-[28deg] bg-gradient-to-r from-white/0 via-white/40 to-white/0"
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#7138D4] shadow-sm shadow-[#7138D4]/10 sm:h-14 sm:w-14">
          <Database className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className={`text-[20px] font-bold leading-tight tracking-tight min-[400px]:text-[22px] sm:text-3xl ${TEXT}`}
          >
            Import Data
          </h1>
          <p className={`mt-1 text-[13.5px] leading-snug sm:text-base ${MUTED}`}>
            Bring records over from spreadsheets when the school starts using the system.
          </p>
        </div>
        <UploadIllustration />
      </div>
    </div>
  );
}

function UploadIllustration() {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      className="h-14 w-16 shrink-0 min-[400px]:h-16 min-[400px]:w-20 sm:h-24 sm:w-28"
    >
      <g stroke="#9254E8" strokeWidth="3.5" strokeLinecap="round">
        <path d="M30 14l6 7" />
        <path d="M44 6l1 9" />
        <path d="M22 26l8 3" />
      </g>
      <path
        d="M44 16h40l14 14v56a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z"
        fill="#7C3AED"
      />
      <path d="M48 20h34l12 12v50a5 5 0 0 1-5 5H48a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z" fill="#fff" />
      <path d="M82 20v8a4 4 0 0 0 4 4h8z" fill="#DDD6FE" />
      <g stroke="#C4B5FD" strokeWidth="4" strokeLinecap="round">
        <path d="M52 36h24" />
        <path d="M52 46h32" />
      </g>
      <rect x="22" y="50" width="22" height="20" rx="4" fill="#16A34A" />
      <path d="M28 55l10 10m0-10L28 65" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="38" y="66" width="28" height="14" rx="3" fill="#3B82F6" />
      <text
        x="52"
        y="76.5"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#fff"
        fontFamily="sans-serif"
      >
        CSV
      </text>
      <circle cx="94" cy="78" r="15" fill="#7138D4" stroke="#fff" strokeWidth="3" />
      <path
        d="M94 86V71m-5 5l5-5 5 5"
        stroke="#fff"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --- Steps --------------------------------------------------------------------------------------

/** Numbered steps joined by a faint line. */
export function ImportSteps({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={i} className="relative flex gap-3">
          {i < steps.length - 1 && (
            <span
              className="absolute left-[13px] top-7 h-[calc(100%-4px)] w-px bg-[#DCCDF8]"
              aria-hidden="true"
            />
          )}
          <span
            className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#9254E8] to-[#7138D4] text-[13px] font-bold text-white shadow-sm shadow-[#7138D4]/30"
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <p className={`pt-0.5 text-[14px] leading-snug sm:text-[15px] ${MUTED}`}>{s}</p>
        </li>
      ))}
    </ol>
  );
}

// --- Spreadsheet picker -------------------------------------------------------------------------

/**
 * Tap (or drop a file) to choose a spreadsheet; shows the chosen file with its size and lets
 * it be changed or removed. The input itself stays in the page (visually hidden).
 */
export function SpreadsheetPicker({
  id,
  file,
  inputRef,
  onFile,
}: {
  id: string;
  file: File | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFile: (f: File | null) => void;
}) {
  const [over, setOver] = useState(false);
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };
  const dragProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: drop,
  };
  return (
    <div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT}
        className="peer sr-only"
        aria-describedby={`${id}-hint`}
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div
          {...dragProps}
          className={`flex items-center gap-3 rounded-2xl border bg-white p-3 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#9254E8] ${over ? 'border-[#9254E8] bg-[#F8F4FF]' : 'border-[#D9C8F7]'}`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`truncate text-[15px] font-semibold ${TEXT}`} title={file.name}>
              {file.name}
            </p>
            <p className={`flex items-center gap-2 whitespace-nowrap text-[12.5px] ${MUTED}`}>
              {fileSize(file.size)}
              <span aria-hidden="true">·</span>
              <label
                htmlFor={id}
                className="cursor-pointer rounded font-semibold text-[#7138D4] hover:underline"
              >
                Change file
              </label>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onFile(null)}
            aria-label={`Remove ${file.name}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#53617A] hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          {...dragProps}
          className={`flex cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 py-5 text-left transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#9254E8] sm:py-6 ${over ? 'border-[#9254E8] bg-[#F1E8FF]' : 'border-[#CDB8F4] bg-[#F8F5FF] hover:border-[#B99BEF] hover:bg-[#F3EEFF]'}`}
        >
          <CloudUpload className="h-9 w-9 shrink-0 text-[#7138D4]" aria-hidden="true" />
          <span className="min-w-0">
            <span className={`block text-[15px] sm:text-base ${TEXT}`}>
              <span className="font-semibold text-[#7138D4]">Choose file</span> or drag and drop
            </span>
            <span id={`${id}-hint`} className={`block text-[13px] ${MUTED}`}>
              .xlsx or .csv, up to {MAX_IMPORT_ROWS.toLocaleString('en-IN')} rows
            </span>
          </span>
        </label>
      )}
      {file && (
        <span id={`${id}-hint`} className="sr-only">
          .xlsx or .csv, up to {MAX_IMPORT_ROWS.toLocaleString('en-IN')} rows
        </span>
      )}
    </div>
  );
}

// --- Results ------------------------------------------------------------------------------------

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/80 px-3 py-2">
      <p className={`text-[12px] ${MUTED}`}>{label}</p>
      <p className={`text-[18px] font-bold tabular-nums ${TEXT}`}>{value}</p>
    </div>
  );
}

/** What the check or the import found: problems by row, or the go-ahead, and the totals. */
export function ImportResults({ result: r }: { result: ImportResult }) {
  const problems = r.errors.length;
  return (
    <div className="space-y-3" aria-live="polite">
      {problems > 0 ? (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3.5">
          <div className="flex items-start gap-2.5">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
            <div>
              <p className="text-[15px] font-bold text-red-800">Please fix the following issues</p>
              <p className="mt-0.5 text-[13.5px] text-red-800">
                {problems} problem{problems === 1 ? '' : 's'} in {r.totalRows} rows. Nothing was
                saved — fix the file and check it again.
              </p>
            </div>
          </div>
          <ul className="mt-3 max-h-80 space-y-2 overflow-auto md:hidden" aria-label="Problems">
            {r.errors.map((e, i) => (
              <li key={i} className="flex gap-2.5 rounded-xl border border-red-100 bg-white p-2.5">
                <span className="h-fit shrink-0 rounded-md bg-red-100 px-2 py-0.5 text-[12.5px] font-bold text-red-700">
                  Row {e.row}
                </span>
                <p className={`min-w-0 text-[13.5px] leading-snug ${TEXT}`}>
                  {e.column && (
                    <code className="mr-1.5 break-all font-mono text-[12.5px] font-semibold text-red-700">
                      {e.column}
                    </code>
                  )}
                  {e.message}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-3 hidden max-h-80 overflow-auto rounded-xl border border-red-100 bg-white md:block">
            <table className={`min-w-full text-sm ${TEXT}`}>
              <thead className="sticky top-0 bg-red-50 text-left text-[13px]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Row</th>
                  <th className="px-3 py-2 font-semibold">Column</th>
                  <th className="px-3 py-2 font-semibold">Problem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-50">
                {r.errors.map((e, i) => (
                  <tr key={i}>
                    <td className="px-3 py-1.5 font-semibold text-red-700">{e.row}</td>
                    <td className="px-3 py-1.5 font-mono text-xs">{e.column ?? '—'}</td>
                    <td className="px-3 py-1.5">{e.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-green-200 bg-green-50/70 p-3.5">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
            <div>
              <p className="text-[15px] font-bold text-green-800">
                {r.dryRun ? 'File is ready to import' : 'Import complete'}
              </p>
              <p className="mt-0.5 text-[13.5px] text-green-800">
                {r.dryRun
                  ? `All ${r.totalRows} rows are valid. Click Import to add them.`
                  : `Imported ${r.created} record${r.created === 1 ? '' : 's'} from ${r.fileName}.`}
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-sm">
            <Stat label="Rows checked" value={r.totalRows} />
            {r.dryRun ? (
              <Stat label="Valid rows" value={r.validRows} />
            ) : (
              <Stat label="Records created" value={r.created} />
            )}
          </div>
        </div>
      )}
      {r.reconciliation.length > 0 && (
        <div className="rounded-2xl border border-[#E4E7F2] p-3">
          <h3 className={`mb-1.5 text-[15px] font-bold ${TEXT}`}>
            {r.dryRun ? 'File summary' : 'Reconciliation'}
          </h3>
          <table className={`w-full text-[13.5px] ${TEXT}`}>
            <thead className={`text-left text-[12px] ${MUTED}`}>
              <tr>
                <th className="py-1 font-medium" />
                <th className="py-1 pl-3 text-right font-medium">In file</th>
                <th className="py-1 pl-3 text-right font-medium">In system</th>
                {!r.dryRun && <th className="py-1" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F7]">
              {r.reconciliation.map((x) => (
                <tr key={x.label}>
                  <td className="py-1.5 pr-2">{x.label}</td>
                  <td className="py-1.5 pl-3 text-right tabular-nums">{x.file}</td>
                  <td className="py-1.5 pl-3 text-right tabular-nums">{x.system}</td>
                  {!r.dryRun && (
                    <td className="py-1.5 pl-2 text-right">
                      {x.ok ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[12px] font-semibold text-green-800">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Matches
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[12px] font-semibold text-red-800">
                          <XCircle className="h-3 w-3" aria-hidden="true" />
                          Differs
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// --- Columns ------------------------------------------------------------------------------------

/** Collapsible list of the template's columns: required ones marked, with their formats. */
export function ColumnsAccordion({
  columns,
  open,
  onToggle,
}: {
  columns: ImportColumn[];
  open: boolean;
  onToggle: () => void;
}) {
  const required = columns.filter((c) => c.required).length;
  return (
    <section className={REPORT_CARD}>
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="import-columns"
          className="flex w-full items-center gap-3 rounded-[20px] p-3.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8] sm:p-4"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FF] text-[#7138D4]">
            <Layers className="h-[22px] w-[22px]" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block text-[17px] font-bold ${TEXT}`}>Columns</span>
            <span className={`block text-[13px] leading-snug ${MUTED}`}>
              Required and optional fields · {columns.length} columns, {required} required
            </span>
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#142447] transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h2>
      <ul
        id="import-columns"
        hidden={!open}
        className="mx-3.5 mb-3.5 divide-y divide-[#EEF0F7] border-t border-[#EEF0F7] sm:mx-4 sm:mb-4"
      >
        {columns.map((c) => (
          <li key={c.name} className="py-2">
            <p className="flex flex-wrap items-center gap-x-1.5">
              <code
                className={`break-all font-mono text-[13.5px] ${c.required ? `font-semibold ${TEXT}` : MUTED}`}
              >
                {c.name}
              </code>
              {c.required && (
                <span className="text-[#DC2626]" aria-label="required">
                  *
                </span>
              )}
            </p>
            <p className={`text-[12.5px] leading-snug ${MUTED}`}>
              {c.description || (c.required ? 'Required' : 'Optional')}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// --- History ------------------------------------------------------------------------------------

/** Earlier imports: cards on phones, a table on wider screens; an empty state when none. */
export function PastImports({ items }: { items: ImportHistoryItem[] | undefined }) {
  const n = items?.length ?? 0;
  return (
    <section className={`p-3.5 sm:p-4 ${REPORT_CARD}`}>
      <div className="flex items-center gap-3 border-b border-[#EEF0F7] pb-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FF] text-[#7138D4]">
          <History className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <h2 className={`min-w-0 flex-1 text-[17px] font-bold ${TEXT}`}>Past imports</h2>
        {items && (
          <span className="shrink-0 rounded-full bg-[#F1E8FF] px-3 py-1 text-[13px] font-semibold text-[#7138D4]">
            {n} import{n === 1 ? '' : 's'}
          </span>
        )}
      </div>
      {!n ? (
        <div className="flex flex-col items-center px-4 py-8 text-center">
          <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F1E8FF] text-[#9254E8]">
            <Inbox className="h-10 w-10" aria-hidden="true" />
            <span className="absolute -right-3 -top-2 text-[#9254E8]" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor">
                <path d="M6 10l3-5M12 14l6-3M11 7l2-5" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </span>
          </span>
          <p className={`mt-4 text-[17px] font-bold ${TEXT}`}>Nothing imported yet</p>
          <p className={`mt-1 text-[14px] ${MUTED}`}>Your past import history will appear here.</p>
        </div>
      ) : (
        <>
          <ul className="mt-3 space-y-2.5 md:hidden" aria-label="Past imports">
            {items!.map((h) => (
              <li key={h.id} className="rounded-2xl border border-[#E4E7F2] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-[15px] font-bold leading-tight ${TEXT}`}>
                    {IMPORT_TYPE_LABELS[h.type]}
                  </p>
                  <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-green-800">
                    {h.created} of {h.rows}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[#53617A]">
                  <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-all font-mono">{h.fileName}</span>
                </p>
                <p className={`mt-0.5 text-[12.5px] ${MUTED}`}>
                  {formatDateTime(h.at)}
                  {h.by ? ` · ${h.by}` : ''}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-2 hidden overflow-x-auto md:block">
            <table className={`min-w-full text-sm ${TEXT}`}>
              <thead className={`text-left text-[13px] ${MUTED}`}>
                <tr>
                  <th className="px-3 py-2 font-medium">When</th>
                  <th className="px-3 py-2 font-medium">What</th>
                  <th className="px-3 py-2 font-medium">File</th>
                  <th className="px-3 py-2 text-right font-medium">Created</th>
                  <th className="px-3 py-2 font-medium">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F7]">
                {items!.map((h) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2">{formatDateTime(h.at)}</td>
                    <td className="px-3 py-2">{IMPORT_TYPE_LABELS[h.type]}</td>
                    <td className="px-3 py-2 font-mono text-xs">{h.fileName}</td>
                    <td className="px-3 py-2 text-right">
                      {h.created} of {h.rows}
                    </td>
                    <td className="px-3 py-2">{h.by ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
