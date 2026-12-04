/* Shared Reports & Exports styling (palette from the design brief). */

/** White card with the design's border and soft purple shadow. */
export const REPORT_CARD =
  'rounded-[20px] border border-[#E4E7F2] bg-white shadow-[0_6px_20px_-10px_rgba(113,56,212,0.18)]';

/** Soft icon colours per report category. */
export const REPORT_TONES = {
  purple: 'bg-[#F1E8FF] text-[#7138D4]',
  blue: 'bg-[#EAF1FF] text-[#2459D6]',
  green: 'bg-green-50 text-green-600',
  orange: 'bg-orange-50 text-orange-500',
  red: 'bg-red-50 text-red-500',
  teal: 'bg-teal-50 text-teal-600',
} as const;
