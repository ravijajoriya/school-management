import type { EnquiryStatus } from '@school/shared';
import {
  Ban,
  CalendarDays,
  CircleCheck,
  Phone,
  Sparkle,
  UserRoundCheck,
  type LucideIcon,
} from 'lucide-react';

/** Icon and colours for each enquiry status. */
export const STATUS_LOOK: Record<
  EnquiryStatus,
  { icon: LucideIcon; pill: string; iconTone: string }
> = {
  NEW: { icon: Sparkle, pill: 'bg-amber-50 text-amber-800', iconTone: 'text-amber-500' },
  CONTACTED: { icon: Phone, pill: 'bg-blue-50 text-blue-800', iconTone: 'text-blue-600' },
  VISIT_SCHEDULED: {
    icon: CalendarDays,
    pill: 'bg-violet-50 text-violet-800',
    iconTone: 'text-violet-600',
  },
  ADMISSION_CONFIRMED: {
    icon: UserRoundCheck,
    pill: 'bg-emerald-50 text-emerald-800',
    iconTone: 'text-emerald-600',
  },
  NOT_INTERESTED: { icon: Ban, pill: 'bg-gray-100 text-gray-700', iconTone: 'text-gray-500' },
  CLOSED: { icon: CircleCheck, pill: 'bg-green-50 text-green-800', iconTone: 'text-green-600' },
};
