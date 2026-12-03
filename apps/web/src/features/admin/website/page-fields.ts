import type { PageKey } from '@school/shared';
import {
  ChartNoAxesColumn,
  Building2,
  FileText,
  ImageIcon,
  Layers,
  CalendarDays,
  Clock,
  Link2,
  Mail,
  Map,
  MapPin,
  PanelBottom,
  Phone,
  Share2,
  type LucideIcon,
} from 'lucide-react';

/** Describes how each page's structured content is edited in the CMS. */
export type FieldDef =
  | {
      kind: 'text';
      key: string;
      label: string;
      rows?: number;
      hint?: string;
      placeholder?: string;
      /** Shown inside the input, on the left. */
      icon?: LucideIcon;
      required?: boolean;
      /** Two half-width fields in a row sit side by side on wider screens. */
      half?: boolean;
      /** The section heading already says what it is; the label is for screen readers only. */
      hideLabel?: boolean;
      type?: 'email' | 'tel' | 'url';
    }
  | { kind: 'image'; key: string; label: string; hint?: string }
  | { kind: 'icon'; key: string; label: string }
  | {
      kind: 'group';
      key: string;
      label: string;
      fields: FieldDef[];
      /** Inside a section: no box or legend of its own. */
      bare?: boolean;
    }
  /** A collapsible heading over some fields; it only groups the form, the content stays flat. */
  | { kind: 'section'; key: string; label: string; icon: LucideIcon; fields: FieldDef[] }
  /** Top-level tabs: one part of the page at a time. `heading` titles the tab's card. */
  | {
      kind: 'tab';
      key: string;
      label: string;
      icon: LucideIcon;
      heading?: string;
      fields: FieldDef[];
    }
  | {
      kind: 'list';
      key: string;
      label: string;
      itemLabel: string;
      max: number;
      fields: FieldDef[];
      newItem: () => Record<string, unknown>;
      /** A boolean on each item shown as an on/off switch in the item's header. */
      toggleKey?: string;
    }
  | { kind: 'stringList'; key: string; label: string; itemLabel: string; max: number };

export const PAGE_PUBLIC_PATHS: Record<PageKey, string> = {
  site: '/contact',
  home: '/',
  about: '/about',
  academics: '/academics',
  facilities: '/facilities',
  admissions: '/admissions',
};

export const PAGE_DESCRIPTIONS: Record<PageKey, string> = {
  site: 'School name, address, phone, email, office hours, map and social links — shown in the header, footer and Contact page.',
  home: 'Hero slides, highlight strip, About section and the statistics band.',
  about: 'Introduction, vision, mission, principal’s message and core values.',
  academics: 'Overview, classes, curriculum, subjects by stage and the academic calendar.',
  facilities: 'The list of facilities with photos.',
  admissions: 'Introduction above the enquiry form and the “Why choose us” list.',
};

export const PAGE_FIELDS: Record<PageKey, FieldDef[]> = {
  site: [
    {
      kind: 'section',
      key: 'basic',
      label: 'Basic details',
      icon: Building2,
      fields: [
        { kind: 'text', key: 'schoolName', label: 'School name', required: true },
        {
          kind: 'text',
          key: 'tagline',
          label: 'Tagline',
          placeholder: 'RBSE Affiliated | Nursery to 12th',
        },
      ],
    },
    {
      kind: 'section',
      key: 'contact',
      label: 'Contact information',
      icon: MapPin,
      fields: [
        { kind: 'text', key: 'address', label: 'Address', rows: 2, required: true },
        {
          kind: 'text',
          key: 'phone',
          label: 'Phone',
          icon: Phone,
          type: 'tel',
          half: true,
          required: true,
        },
        { kind: 'text', key: 'email', label: 'Email', icon: Mail, type: 'email', half: true },
      ],
    },
    {
      kind: 'section',
      key: 'hours',
      label: 'Office hours',
      icon: Clock,
      fields: [
        {
          kind: 'text',
          key: 'officeHours',
          label: 'Office hours',
          hideLabel: true,
          icon: CalendarDays,
          placeholder: 'Monday – Saturday, 8:00 AM – 4:00 PM',
        },
      ],
    },
    {
      kind: 'section',
      key: 'map',
      label: 'Google Maps',
      icon: Map,
      fields: [
        {
          kind: 'text',
          key: 'mapEmbedUrl',
          label: 'Google Maps embed link',
          icon: Link2,
          type: 'url',
          placeholder: 'https://www.google.com/maps/embed?…',
          hint: 'In Google Maps: Share → Embed a map → copy only the link inside src="…".',
        },
      ],
    },
    {
      kind: 'section',
      key: 'social',
      label: 'Social media',
      icon: Share2,
      fields: [
        {
          kind: 'group',
          key: 'social',
          label: 'Social media links',
          bare: true,
          fields: [
            { kind: 'text', key: 'facebook', label: 'Facebook page URL', icon: Link2, type: 'url' },
            { kind: 'text', key: 'instagram', label: 'Instagram URL', icon: Link2, type: 'url' },
            {
              kind: 'text',
              key: 'youtube',
              label: 'YouTube channel URL',
              icon: Link2,
              type: 'url',
            },
          ],
        },
      ],
    },
    {
      kind: 'section',
      key: 'footer',
      label: 'Footer',
      icon: PanelBottom,
      fields: [{ kind: 'text', key: 'footerText', label: 'Footer text', rows: 3 }],
    },
  ],
  home: [
    {
      kind: 'tab',
      key: 'slides',
      label: 'Hero Slides',
      icon: ImageIcon,
      fields: [
        {
          kind: 'list',
          key: 'heroSlides',
          label: 'Hero slides',
          itemLabel: 'Slide',
          max: 5,
          toggleKey: 'enabled',
          newItem: () => ({ heading: '', highlight: '', text: '', imageId: null, enabled: true }),
          fields: [
            { kind: 'text', key: 'heading', label: 'Heading', placeholder: 'Shaping' },
            {
              kind: 'text',
              key: 'highlight',
              label: 'Highlighted words (gold)',
              placeholder: 'Bright Futures',
            },
            { kind: 'text', key: 'text', label: 'Text', rows: 2 },
            {
              kind: 'image',
              key: 'imageId',
              label: 'Background photo',
              hint: 'Wide photo, at least 1600 px across.',
            },
          ],
        },
      ],
    },
    {
      kind: 'tab',
      key: 'highlights',
      label: 'Highlights',
      icon: Layers,
      fields: [
        {
          kind: 'list',
          key: 'highlights',
          label: 'Highlight strip',
          itemLabel: 'Highlight',
          max: 6,
          newItem: () => ({ title: '', icon: 'star' }),
          fields: [
            { kind: 'text', key: 'title', label: 'Title' },
            { kind: 'icon', key: 'icon', label: 'Icon' },
          ],
        },
      ],
    },
    {
      kind: 'tab',
      key: 'about',
      label: 'About',
      icon: FileText,
      heading: 'About section',
      fields: [
        {
          kind: 'group',
          key: 'about',
          label: 'About section',
          bare: true,
          fields: [
            { kind: 'text', key: 'heading', label: 'Heading' },
            { kind: 'text', key: 'text', label: 'Text', rows: 4 },
            {
              kind: 'stringList',
              key: 'points',
              label: 'Bullet points',
              itemLabel: 'Point',
              max: 6,
            },
            { kind: 'image', key: 'imageId', label: 'Photo' },
          ],
        },
      ],
    },
    {
      kind: 'tab',
      key: 'stats',
      label: 'Statistics',
      icon: ChartNoAxesColumn,
      fields: [
        {
          kind: 'list',
          key: 'stats',
          label: 'Statistics band',
          itemLabel: 'Statistic',
          max: 4,
          newItem: () => ({ value: '', label: '', icon: 'star' }),
          fields: [
            { kind: 'text', key: 'value', label: 'Number', placeholder: '1,000+' },
            { kind: 'text', key: 'label', label: 'Label', placeholder: 'Students' },
            { kind: 'icon', key: 'icon', label: 'Icon' },
          ],
        },
      ],
    },
  ],
  about: [
    {
      kind: 'group',
      key: 'intro',
      label: 'About our school',
      fields: [
        { kind: 'text', key: 'heading', label: 'Heading' },
        { kind: 'text', key: 'text', label: 'Text', rows: 6 },
        { kind: 'image', key: 'imageId', label: 'Photo' },
      ],
    },
    { kind: 'text', key: 'vision', label: 'Our vision', rows: 3 },
    { kind: 'text', key: 'mission', label: 'Our mission', rows: 3 },
    {
      kind: 'group',
      key: 'principal',
      label: 'Principal’s message (hidden while the message is empty)',
      fields: [
        { kind: 'text', key: 'name', label: 'Name' },
        { kind: 'text', key: 'designation', label: 'Designation' },
        { kind: 'text', key: 'message', label: 'Message', rows: 6 },
        { kind: 'image', key: 'imageId', label: 'Photo' },
      ],
    },
    {
      kind: 'list',
      key: 'coreValues',
      label: 'Core values',
      itemLabel: 'Value',
      max: 8,
      newItem: () => ({ title: '', description: '' }),
      fields: [
        { kind: 'text', key: 'title', label: 'Title' },
        { kind: 'text', key: 'description', label: 'Description', rows: 2 },
      ],
    },
  ],
  academics: [
    {
      kind: 'group',
      key: 'overview',
      label: 'Academic overview',
      fields: [
        { kind: 'text', key: 'text', label: 'Text', rows: 5 },
        { kind: 'image', key: 'imageId', label: 'Photo' },
      ],
    },
    {
      kind: 'text',
      key: 'classesOffered',
      label: 'Classes offered (text)',
      rows: 3,
      hint: 'The list of classes itself comes from the class catalogue.',
    },
    { kind: 'text', key: 'curriculum', label: 'Curriculum', rows: 4 },
    {
      kind: 'list',
      key: 'subjects',
      label: 'Subjects by stage',
      itemLabel: 'Stage',
      max: 10,
      newItem: () => ({ stage: '', subjects: '' }),
      fields: [
        { kind: 'text', key: 'stage', label: 'Stage', placeholder: 'Primary (Classes 1–5)' },
        { kind: 'text', key: 'subjects', label: 'Subjects', rows: 2 },
      ],
    },
    {
      kind: 'list',
      key: 'calendar',
      label: 'Academic calendar',
      itemLabel: 'Entry',
      max: 24,
      newItem: () => ({ period: '', event: '' }),
      fields: [
        { kind: 'text', key: 'period', label: 'When', placeholder: 'April' },
        { kind: 'text', key: 'event', label: 'What', placeholder: 'New session begins' },
      ],
    },
  ],
  facilities: [
    { kind: 'text', key: 'intro', label: 'Introduction', rows: 2 },
    {
      kind: 'list',
      key: 'items',
      label: 'Facilities',
      itemLabel: 'Facility',
      max: 16,
      newItem: () => ({ title: '', description: '', icon: 'building', imageId: null }),
      fields: [
        { kind: 'text', key: 'title', label: 'Title' },
        { kind: 'text', key: 'description', label: 'Description', rows: 2 },
        { kind: 'icon', key: 'icon', label: 'Icon' },
        { kind: 'image', key: 'imageId', label: 'Photo' },
      ],
    },
  ],
  admissions: [
    { kind: 'text', key: 'intro', label: 'Introduction above the form', rows: 3 },
    {
      kind: 'stringList',
      key: 'whyChooseUs',
      label: '“Why choose us?” list',
      itemLabel: 'Reason',
      max: 8,
    },
  ],
};
