import { DOCUMENT_TYPE_LABELS, type DocumentItem } from '@school/shared';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { SectionCard } from '@/components/common/SectionCard';
import { Alert, Button, Select } from '@/components/ui';
import { errorMessages } from '@/lib/api-client';
import { formatBytes, formatDateTime } from '@/lib/format';
import { downloadPrivateFile, useDocumentActions } from '../people-api';
import { useConfirm } from '@/lib/dialogs';

/** Private documents of a staff member or student: upload, download, delete. */
export function DocumentsPanel({
  basePath,
  refreshKey,
  documents,
  types,
  canManage,
  canDownload = true,
  compact = false,
}: {
  basePath: string;
  refreshKey: string;
  documents: DocumentItem[];
  types: readonly string[];
  canManage: boolean;
  canDownload?: boolean;
  /** Narrow column: short note, type and Upload stacked. */
  compact?: boolean;
}) {
  const confirm = useConfirm();
  const { upload, remove } = useDocumentActions(basePath, refreshKey);
  const [type, setType] = useState(types[0]);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      await upload.mutateAsync({ file, documentType: type });
    } catch (e) {
      setError(errorMessages(e)[0].replace(/^file: /, ''));
    }
  };

  return (
    <SectionCard icon={FileText} title="Documents" tone="violet">
      <p
        className="-mt-1 text-xs text-ink-muted"
        title={compact ? 'Private — only staff with permission can download.' : undefined}
      >
        {compact
          ? 'PDF, JPEG or PNG up to 10 MB.'
          : 'Private — only staff with permission can download. PDF, JPEG or PNG up to 10 MB.'}
      </p>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {canManage && (
        <div className={`mt-3 flex gap-2 ${compact ? 'flex-col' : ''}`}>
          <Select
            className={`min-w-0 flex-1 ${compact ? '' : 'sm:max-w-xs'}`}
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Document type"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {DOCUMENT_TYPE_LABELS[t] ?? t}
              </option>
            ))}
          </Select>
          <input
            ref={input}
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <Button
            variant="secondary"
            className={`shrink-0 ${compact ? 'w-full' : ''}`}
            onClick={() => input.current?.click()}
            loading={upload.isPending}
          >
            <Upload className="h-4 w-4" aria-hidden="true" /> Upload
          </Button>
        </div>
      )}
      {documents.length === 0 ? (
        <p
          className={`mt-3 flex items-center gap-2.5 rounded-lg border border-dashed border-gray-300 text-ink-muted ${compact ? 'px-2.5 py-2 text-xs' : 'px-3.5 py-3 text-sm'}`}
        >
          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" /> No documents uploaded.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">
          {documents.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-5 w-5 shrink-0 text-brand-gold" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {DOCUMENT_TYPE_LABELS[d.documentType] ?? d.documentType}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {d.fileName} · {formatBytes(d.fileSizeBytes)} · {formatDateTime(d.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0">
                {canDownload && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Download ${d.fileName}`}
                    onClick={() =>
                      downloadPrivateFile(`${basePath}/documents/${d.id}`, d.fileName).catch((e) =>
                        setError(errorMessages(e)[0]),
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
                {canManage && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${d.fileName}`}
                    onClick={async () => {
                      if (
                        await confirm({
                          title: 'Delete this document?',
                          confirmLabel: 'Delete',
                          tone: 'danger',
                        })
                      )
                        void remove.mutate(d.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
