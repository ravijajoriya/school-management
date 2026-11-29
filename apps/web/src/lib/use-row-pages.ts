import { usePagination } from './use-pagination';

/**
 * Pages over rows that are already loaded (reports whose totals need every row). Uses the same
 * remembered page size as server-paged lists. Call `setPage(1)` when a filter changes; the page
 * is also clamped if the rows shrink.
 */
export function useRowPages(total: number) {
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  return {
    page: current,
    pageSize,
    setPage,
    setPageSize,
    totalPages,
    total,
    /** Whether the row at this index is on the current page. */
    onPage: (index: number) => index >= start && index < start + pageSize,
  };
}
