import { formatDate, formatDateTime, formatTime } from '@/lib/format';

/** "2:00 pm" when it ends the same day, otherwise the full date and time. */
export const endLabel = (start: string, end: string) =>
  formatDate(start) === formatDate(end) ? formatTime(end) : formatDateTime(end);
