import type { AuditLogItem } from '@school/shared';
import { FileSearch } from 'lucide-react';
import { useState } from 'react';
import { Alert, Button, EmptyState, PageSpinner, Pagination } from '@/components/ui';
import { errorMessages } from '@/lib/api-client';
import { formatDateTime } from '@/lib/format';
import { useMediaQuery } from '@/lib/use-media-query';
import { usePagination } from '@/lib/use-pagination';
import { useAuditLogs } from '../api';
import {
  ActionBadge,
  AuditCard,
  AuditDetails,
  AuditFilters,
  AuditHero,
  AuditSurface,
  type AuditFilterValues,
} from '../components/AuditParts';

const EMPTY: AuditFilterValues = { action: '', from: '', to: '' };

export function AuditLogsPage() {
  const [draft, setDraft] = useState<AuditFilterValues>(EMPTY);
  const [applied, setApplied] = useState<AuditFilterValues>(EMPTY);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [viewing, setViewing] = useState<AuditLogItem | null>(null);
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const wide = useMediaQuery('(min-width: 768px)');

  const logs = useAuditLogs({ ...applied, action: applied.action.trim(), page, pageSize });
  const filtering = !!(applied.action || applied.from || applied.to);

  const apply = () => {
    setApplied(draft);
    setPage(1);
    // On a phone, fold the filters away so the results come into view.
    if (!wide) setFiltersOpen(false);
  };
  const clear = () => {
    setDraft(EMPTY);
    setApplied(EMPTY);
    setPage(1);
  };

  return (
    <div className="max-w-6xl">
      <AuditHero />
      <AuditFilters
        draft={draft}
        applied={applied}
        open={filtersOpen}
        onToggle={() => setFiltersOpen((o) => !o)}
        onChange={setDraft}
        onApply={apply}
        onClear={clear}
      />

      {logs.isLoading ? (
        <PageSpinner />
      ) : logs.isError ? (
        <Alert>{errorMessages(logs.error)[0]}</Alert>
      ) : !logs.data?.items.length ? (
        <AuditSurface>
          <EmptyState
            icon={FileSearch}
            title="No audit entries"
            description={filtering ? 'Nothing matches these filters.' : undefined}
          />
        </AuditSurface>
      ) : (
        <>
          <ul className="space-y-3 md:hidden" aria-label="Audit entries">
            {logs.data.items.map((log) => (
              <AuditCard key={log.id} log={log} onDetails={() => setViewing(log)} />
            ))}
          </ul>
          <AuditSurface className="hidden p-2 md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-sm text-[#182447]">
                <thead className="bg-[#F1E8FF]/70 text-left">
                  <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold [&>th:first-child]:rounded-l-xl [&>th:last-child]:rounded-r-xl">
                    <th>When</th>
                    <th>Who</th>
                    <th>Action</th>
                    <th>Record</th>
                    <th>IP address</th>
                    <th>
                      <span className="sr-only">Details</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-[#EEF0F7]">
                  {logs.data.items.map((log) => (
                    <tr key={log.id} className="[&>td]:px-4 [&>td]:py-3">
                      <td className="whitespace-nowrap text-[#596579]">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td>{log.user?.fullName ?? <span className="text-[#596579]">—</span>}</td>
                      <td>
                        <ActionBadge action={log.action} />
                      </td>
                      <td className="text-[#596579]">{log.entityType}</td>
                      <td className="font-mono text-xs text-[#596579]">{log.ipAddress ?? '—'}</td>
                      <td className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="!text-[#7138D4] hover:!bg-[#F1E8FF]"
                          onClick={() => setViewing(log)}
                        >
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AuditSurface>
        </>
      )}
      {logs.data && logs.data.total > 0 && (
        <AuditSurface className="mt-3 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={logs.data.page}
            totalPages={logs.data.totalPages}
            total={logs.data.total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </AuditSurface>
      )}
      {viewing && <AuditDetails log={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
