import {
  Atom,
  BookOpen,
  Calculator,
  Flower2,
  FlaskConical,
  Globe,
  Laptop,
  Leaf,
  Microscope,
  Sprout,
  type LucideIcon,
} from 'lucide-react';

export type SubjectLook = { icon: LucideIcon | string; tone: string };

/** An icon (or letter) and colour that suit the subject; order matters ("computer science"). */
export function subjectLook(name: string): SubjectLook {
  const n = name.toLowerCase();
  if (/computer|\bit\b|informatics/.test(n))
    return { icon: Laptop, tone: 'bg-blue-50 text-blue-700' };
  if (/social|history|geograph|civics/.test(n))
    return { icon: Globe, tone: 'bg-amber-50 text-amber-700' };
  if (/environment|evs/.test(n)) return { icon: Sprout, tone: 'bg-emerald-50 text-emerald-600' };
  if (/biolog/.test(n)) return { icon: Leaf, tone: 'bg-green-50 text-green-700' };
  if (/chemis/.test(n)) return { icon: FlaskConical, tone: 'bg-red-50 text-red-600' };
  if (/physics/.test(n)) return { icon: Atom, tone: 'bg-violet-50 text-violet-700' };
  if (/science/.test(n)) return { icon: Microscope, tone: 'bg-cyan-50 text-cyan-700' };
  if (/math/.test(n)) return { icon: Calculator, tone: 'bg-blue-50 text-blue-700' };
  if (/hindi/.test(n)) return { icon: 'अ', tone: 'bg-amber-50 text-amber-700' };
  if (/sanskrit/.test(n)) return { icon: Flower2, tone: 'bg-rose-50 text-rose-600' };
  if (/english/.test(n)) return { icon: BookOpen, tone: 'bg-violet-50 text-violet-700' };
  return { icon: BookOpen, tone: 'bg-gray-100 text-ink-muted' };
}
