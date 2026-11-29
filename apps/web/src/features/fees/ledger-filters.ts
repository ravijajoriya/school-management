import type { PaymentListItem } from '@school/shared';

export type PaymentFilter = 'all' | 'posted' | 'pending' | 'cancelled';

export const PAYMENT_FILTERS: [PaymentFilter, string][] = [
  ['all', 'All payments'],
  ['posted', 'Received'],
  ['pending', 'Cheques pending'],
  ['cancelled', 'Void / reversed'],
];

export const matchesPaymentFilter = (p: PaymentListItem, f: PaymentFilter) =>
  f === 'all' ||
  (f === 'posted' && p.status === 'POSTED') ||
  (f === 'pending' && p.status === 'POSTED' && p.chequeStatus === 'PENDING') ||
  (f === 'cancelled' && p.status !== 'POSTED');
