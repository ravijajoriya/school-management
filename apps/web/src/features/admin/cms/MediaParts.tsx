import { MEDIA_CATEGORY_LABELS, type MediaItem } from '@school/shared';
import { Check, Eye, EyeOff, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { RowMenu, type RowMenuItem } from '@/components/common/ListParts';
import { formatBytes } from '@/lib/format';

/*
 * Media Library palette (from the design brief): navy #142B50, gold #F2B632, purple #8874E8,
 * text #202B3C, secondary #647084, border #E5E9F0.
 */
export const MEDIA_CARD =
  'rounded-[18px] border border-[#E5E9F0] bg-white shadow-[0_6px_18px_-12px_rgba(20,43,80,0.25)]';

/** Title with the gold underline and the short description. */
export function MediaIntro() {
  return (
    <div className="mb-3 sm:mb-4">
      <h1 className="text-[24px] font-bold leading-tight tracking-tight text-[#142B50] sm:text-3xl">
        Media Library
      </h1>
      <span
        className="mt-2 block h-1 w-12 rounded-full bg-gradient-to-r from-[#F2B632] to-amber-400"
        aria-hidden="true"
      />
      <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#647084] sm:text-base">
        Photos for the gallery, banners and website pages. JPEG, PNG or WebP, up to 5 MB each.
      </p>
    </div>
  );
}

/**
 * One photo: preview (4:3), title, category and size; a tick box to select it and a ⋯ menu.
 * Tapping the picture opens its details.
 */
export function MediaCard({
  item: m,
  selected,
  onToggleSelect,
  onOpen,
  onToggleVisibility,
  onDelete,
}: {
  item: MediaItem;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
}) {
  const titleId = useId();
  const title = m.title ?? 'Untitled';
  const actions: RowMenuItem[] = [
    { label: 'Edit details', icon: Pencil, onSelect: onOpen },
    ...(m.isPublic ? [{ label: 'View full size', icon: ExternalLink, href: m.url }] : []),
    {
      label: m.isPublic ? 'Hide from site' : 'Show on site',
      icon: m.isPublic ? EyeOff : Eye,
      onSelect: onToggleVisibility,
    },
    { label: 'Delete', icon: Trash2, onSelect: onDelete, danger: true },
  ];
  return (
    <li
      aria-labelledby={titleId}
      className={`relative ${MEDIA_CARD} transition-shadow has-[[aria-expanded=true]]:z-30 ${selected ? '!border-[#8874E8] ring-2 ring-[#8874E8]/60' : ''}`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-describedby={titleId}
        aria-label={`Open ${title}`}
        className="block w-full overflow-hidden rounded-t-[17px] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8874E8]"
      >
        {m.isPublic ? (
          <img
            src={m.url}
            alt={m.altText ?? m.title ?? ''}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <span className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 bg-[#F4F6FB] text-[#647084]">
            <EyeOff className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs font-medium">Hidden from website</span>
          </span>
        )}
      </button>
      <label className="absolute left-1.5 top-1.5 flex h-10 w-10 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggleSelect}
          aria-label={`Select ${title}`}
          className="peer sr-only"
        />
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-md border-2 shadow-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#8874E8] ${selected ? 'border-[#8874E8] bg-[#8874E8] text-white' : 'border-white bg-white/70 text-transparent'}`}
          aria-hidden="true"
        >
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      </label>
      <div className="absolute right-1.5 top-1.5 [&_button[aria-haspopup]]:!h-9 [&_button[aria-haspopup]]:!w-11 [&_button[aria-haspopup]]:!rounded-full [&_button[aria-haspopup]]:!bg-[#142B50]/55 [&_button[aria-haspopup]]:!text-white [&_button[aria-haspopup]]:backdrop-blur-sm [&_button[aria-haspopup]]:hover:!bg-[#142B50]/75 [&_[role=menu]]:!top-10 [&_[role=menu]]:!w-40">
        <RowMenu large horizontal label="Photo actions" items={actions} />
      </div>
      <div className="px-3 py-2.5">
        <p id={titleId} className="truncate text-[15px] font-bold text-[#142B50]" title={title}>
          {title}
        </p>
        <p className="truncate text-[13px] text-[#647084]">
          {MEDIA_CATEGORY_LABELS[m.category]} · {formatBytes(m.fileSizeBytes)}
        </p>
      </div>
    </li>
  );
}
