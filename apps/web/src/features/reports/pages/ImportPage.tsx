import {
  IMPORT_COLUMNS,
  IMPORT_TYPES,
  IMPORT_TYPE_LABELS,
  type ImportResult,
  type ImportType,
} from '@school/shared';
import {
  CircleCheck,
  Coins,
  Contact,
  Download,
  Upload,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Alert, Button } from '@/components/ui';
import { IconSelect } from '@/components/common/ListParts';
import { errorMessages } from '@/lib/api-client';
import { useConfirm } from '@/lib/dialogs';
import { useMediaQuery } from '@/lib/use-media-query';
import { fileProblem } from '../components/import-file';
import {
  ColumnsAccordion,
  ImportHero,
  ImportResults,
  ImportSteps,
  PastImports,
  SpreadsheetPicker,
} from '../components/ImportParts';
import { REPORT_CARD } from '../components/reports-look';
import {
  blobErrorMessage,
  downloadImportTemplate,
  useImportHistory,
  useRunImport,
} from '../reports-api';

const TYPE_ICON: Record<ImportType, LucideIcon> = {
  students: Users,
  staff: Contact,
  'opening-balances': Coins,
};

const STEPS = [
  'Download the template, fill it in Excel (one row per record) and save it as .xlsx or .csv.',
  'Check the file. Nothing is saved; every problem is listed with its row number.',
  'Fix the problems and check again. When it is clean, import it.',
];

/**
 * Go-live data import: download the template, fill it in (Excel or CSV), check the file (nothing
 * is saved), fix any errors, then import. Imports are all-or-nothing and end with a reconciliation.
 */
export function ImportPage() {
  const confirm = useConfirm();
  const [type, setType] = useState<ImportType>('students');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [templateBusy, setTemplateBusy] = useState(false);
  const wide = useMediaQuery('(min-width: 1024px)');
  const [columnsOpen, setColumnsOpen] = useState(wide);
  const input = useRef<HTMLInputElement>(null);
  const run = useRunImport();
  const history = useImportHistory();

  const go = async (dryRun: boolean) => {
    if (!file || run.isPending) return;
    if (
      !dryRun &&
      !(await confirm({
        title: `Import ${file.name}?`,
        message: `This adds the records to the live system.`,
        confirmLabel: 'Import',
      }))
    )
      return;
    setError(null);
    try {
      setResult(await run.mutateAsync({ type, file, dryRun }));
    } catch (e) {
      setResult(null);
      setError(
        errorMessages(e)
          .join(' ')
          .replace(/^file: /, ''),
      );
    }
  };
  const clearInput = () => {
    if (input.current) input.current.value = '';
  };
  const pick = (f: File | null) => {
    setResult(null);
    setError(null);
    const problem = f && fileProblem(f);
    if (problem) {
      setError(problem);
      setFile(null);
      clearInput();
      return;
    }
    setFile(f);
    if (!f) clearInput();
  };
  const reset = (t: ImportType) => {
    setType(t);
    setFile(null);
    setResult(null);
    setError(null);
    clearInput();
  };
  const downloadTemplate = async () => {
    setTemplateBusy(true);
    setError(null);
    try {
      await downloadImportTemplate(type);
    } catch (e) {
      setError(await blobErrorMessage(e));
    } finally {
      setTemplateBusy(false);
    }
  };
  const checked = result?.dryRun && result.errors.length === 0 && result.fileName === file?.name;
  const checking = run.isPending && run.variables?.dryRun === true;
  const importing = run.isPending && run.variables?.dryRun === false;

  return (
    <div className="max-w-5xl">
      <ImportHero />
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start [&>*]:min-w-0">
        <section className={`space-y-4 p-3.5 sm:p-5 ${REPORT_CARD}`}>
          <div>
            <label
              htmlFor="im-type"
              className="mb-1.5 block text-[17px] font-bold text-[#142447] sm:text-lg"
            >
              What are you importing?
            </label>
            <IconSelect
              id="im-type"
              icon={TYPE_ICON[type]}
              value={type}
              onChange={(e) => reset(e.target.value as ImportType)}
              className="max-[399px]:[&>span]:hidden max-[399px]:[&_select]:!pl-3 [&>span]:!left-3.5 [&>span]:text-[#7138D4] [&>span_svg]:!h-5 [&>span_svg]:!w-5 [&_select]:!h-12 [&_select]:!rounded-xl [&_select]:!border-[#E4E7F2] min-[400px]:[&_select]:!pl-11 [&_select]:!text-[16px] [&_select]:!text-[#142447] [&_select]:focus:!border-[#9254E8] [&_select]:focus:!ring-[#9254E8]/30"
            >
              {IMPORT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {IMPORT_TYPE_LABELS[t]}
                </option>
              ))}
            </IconSelect>
          </div>
          <ImportSteps steps={STEPS} />
          <Button
            variant="secondary"
            loading={templateBusy}
            onClick={() => void downloadTemplate()}
            className="!h-11 w-full !rounded-xl !border-[#CDB8F4] !bg-[#F8F5FF] !px-5 text-[15px] !font-semibold !text-[#142447] hover:!border-[#B99BEF] hover:!bg-[#F1E8FF] focus-visible:!ring-[#9254E8] min-[400px]:w-auto"
          >
            {!templateBusy && <Download className="h-5 w-5 text-[#7138D4]" aria-hidden="true" />}{' '}
            Download template
          </Button>

          <div className="border-t border-dashed border-[#E0D6F5] pt-4">
            <label
              htmlFor="im-file"
              className="mb-2 block text-[16px] font-bold text-[#142447] sm:text-[17px]"
            >
              Spreadsheet
            </label>
            <SpreadsheetPicker id="im-file" file={file} inputRef={input} onFile={pick} />
          </div>

          <div className="grid gap-2.5 min-[360px]:grid-cols-2 sm:gap-3">
            <Button
              variant="secondary"
              disabled={!file || run.isPending}
              loading={checking}
              onClick={() => void go(true)}
              className="!h-11 !rounded-xl !border-[#D9C8F7] !bg-white text-[15px] !font-semibold !text-[#142447] hover:!border-[#B99BEF] hover:!bg-[#F8F4FF] focus-visible:!ring-[#9254E8]"
            >
              {!checking && <CircleCheck className="h-5 w-5" aria-hidden="true" />} Check file
            </Button>
            <Button
              disabled={!checked || run.isPending}
              loading={importing}
              onClick={() => void go(false)}
              className="!h-11 !rounded-xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] text-[15px] !font-semibold !text-white shadow-md !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8]"
            >
              {!importing && <Upload className="h-5 w-5" aria-hidden="true" />} Import
            </Button>
          </div>
          {file && !checked && !result && !error && (
            <p className="-mt-1 text-[13px] text-[#53617A]">
              Check the file first; Import unlocks when it has no problems.
            </p>
          )}
          {error && <Alert>{error}</Alert>}
          {result && <ImportResults result={result} />}
        </section>

        <ColumnsAccordion
          columns={IMPORT_COLUMNS[type]}
          open={columnsOpen}
          onToggle={() => setColumnsOpen((o) => !o)}
        />
      </div>

      <div className="mt-3 sm:mt-4">
        <PastImports items={history.data} />
      </div>
    </div>
  );
}
