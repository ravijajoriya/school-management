import type { LeaveRequestItem } from '@school/shared';
import { formatDate, shortDateRange } from '@/lib/format';

/** "12 Dec 2026" or "12 Dec 2026 – 14 Dec 2026". */
export const leaveDates = (l: Pick<LeaveRequestItem, 'startDate' | 'endDate'>) =>
  l.startDate === l.endDate
    ? formatDate(l.startDate)
    : `${formatDate(l.startDate)} – ${formatDate(l.endDate)}`;

/** Compact range for cards: "9 – 13 Dec 2026", "30 Nov – 1 Dec 2026", or full dates across years. */
export const shortLeaveDates = (l: Pick<LeaveRequestItem, 'startDate' | 'endDate'>) =>
  shortDateRange(l.startDate, l.endDate);
