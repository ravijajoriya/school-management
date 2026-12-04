import type { MediaItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MediaCard } from './MediaParts';

const photo = (over: Partial<MediaItem> = {}): MediaItem => ({
  id: 'm1',
  title: 'Athletics',
  category: 'SPORTS',
  mimeType: 'image/jpeg',
  fileSizeBytes: 307 * 1024,
  altText: 'Running track',
  isPublic: true,
  url: 'https://example.test/athletics.jpg',
  createdAt: '2026-11-25T12:24:00.000Z',
  uploadedBy: { id: 'u1', fullName: 'School Administrator' },
  ...over,
});

const setup = (m: MediaItem, selected = false) => {
  const handlers = {
    onToggleSelect: vi.fn(),
    onOpen: vi.fn(),
    onToggleVisibility: vi.fn(),
    onDelete: vi.fn(),
  };
  render(
    <ul>
      <MediaCard item={m} selected={selected} {...handlers} />
    </ul>,
  );
  return handlers;
};

describe('MediaCard', () => {
  it('shows the photo, title, category and size, and opens on tap', async () => {
    const h = setup(photo());
    expect(screen.getByRole('img', { name: 'Running track' })).toHaveAttribute(
      'src',
      'https://example.test/athletics.jpg',
    );
    expect(screen.getByText('Athletics')).toBeInTheDocument();
    expect(screen.getByText(/Sports · 307/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open Athletics' }));
    expect(h.onOpen).toHaveBeenCalled();
  });

  it('selects with the tick box', async () => {
    const h = setup(photo());
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Athletics' }));
    expect(h.onToggleSelect).toHaveBeenCalled();
  });

  it('offers edit, full size, hide and delete in its menu', async () => {
    const h = setup(photo());
    await userEvent.click(screen.getByRole('button', { name: 'Photo actions' }));
    expect(screen.getByRole('menuitem', { name: /View full size/ })).toHaveAttribute(
      'href',
      'https://example.test/athletics.jpg',
    );
    await userEvent.click(screen.getByRole('menuitem', { name: /Hide from site/ }));
    expect(h.onToggleVisibility).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Photo actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Delete/ }));
    expect(h.onDelete).toHaveBeenCalled();
  });

  it('shows a placeholder and "Show on site" for a hidden photo', async () => {
    setup(photo({ isPublic: false, title: null }));
    expect(screen.getByText('Hidden from website')).toBeInTheDocument();
    expect(screen.getByText('Untitled')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Photo actions' }));
    expect(screen.getByRole('menuitem', { name: /Show on site/ })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /View full size/ })).not.toBeInTheDocument();
  });
});
