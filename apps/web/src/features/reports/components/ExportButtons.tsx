import { REPORT_EXPORTS, type ExportFormat, type ReportExportKey } from '@school/shared';
import { CircleCheck, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { blobErrorMessage, downloadExport } from '../reports-api';

/** Reports & Exports look: white CSV with a lavender edge, purple Excel; 44px tall. */
const VIOLET = {
  base: '!h-11 !rounded-xl !px-4 text-[14.5px] !font-semibold focus-visible:!ring-[#9254E8]',
  csv: '!border-[#D9C8F7] !bg-white !text-[#142447] hover:!border-[#B99BEF] hover:!bg-[#F8F4FF]',
  xlsx: '!border-transparent bg-gradient-to-r from-[#7138D4] to-[#9254E8] !text-white shadow-md !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC]',
};

/**
 * "CSV" and "Excel" download buttons for an approved export. Hidden for users without the
 * report's permission (the server checks again and records every download in the audit log).
 * While one download runs, both buttons wait, so a file is never requested twice.
 */
export function ExportButtons({
  report,
  params = {},
  disabled,
  size = 'sm',
  tone = 'default',
  className = 'inline-flex flex-wrap items-center gap-2',
}: {
  report: ReportExportKey;
  params?: Record<string, string | undefined>;
  disabled?: boolean;
  size?: 'sm' | 'md';
  /** `violet`: the Reports & Exports styling, with a short "Downloaded" note on success. */
  tone?: 'default' | 'violet';
  /** Layout of the wrapper (e.g. `contents` to let the buttons join a parent grid). */
  className?: string;
}) {
  const { can } = useAuth();
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 3000);
    return () => clearTimeout(t);
  }, [done]);
  if (!can(REPORT_EXPORTS[report].permission)) return null;
  const violet = tone === 'violet';
  const go = async (format: ExportFormat) => {
    setBusy(format);
    setError(null);
    setDone(false);
    try {
      await downloadExport(report, format, params);
      setDone(true);
    } catch (e) {
      setError(await blobErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  const iconClass = violet ? 'h-[18px] w-[18px]' : 'h-4 w-4';
  return (
    <span className={`${className} print:hidden`}>
      <Button
        size={size}
        variant="secondary"
        className={violet ? `${VIOLET.base} ${VIOLET.csv}` : undefined}
        disabled={disabled || !!busy}
        loading={busy === 'csv'}
        onClick={() => go('csv')}
      >
        {busy !== 'csv' && <Download className={iconClass} aria-hidden="true" />} CSV
      </Button>
      <Button
        size={size}
        variant={violet ? 'primary' : 'secondary'}
        className={violet ? `${VIOLET.base} ${VIOLET.xlsx}` : undefined}
        disabled={disabled || !!busy}
        loading={busy === 'xlsx'}
        onClick={() => go('xlsx')}
      >
        {busy !== 'xlsx' && <Download className={iconClass} aria-hidden="true" />} Excel
      </Button>
      {error && (
        <span role="alert" className="col-span-full text-xs text-red-700">
          {error}
        </span>
      )}
      {violet && done && (
        <span
          role="status"
          className="col-span-full inline-flex items-center gap-1.5 text-[12.5px] font-medium text-green-700"
        >
          <CircleCheck className="h-4 w-4" aria-hidden="true" /> Downloaded
        </span>
      )}
    </span>
  );
}
