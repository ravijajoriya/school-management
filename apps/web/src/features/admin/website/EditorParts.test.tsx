import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Layers, MapPin } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { ListItemCard, PageSection, PageTabs, PublishStatus, Switch } from './EditorParts';

describe('PageSection', () => {
  it('starts open and folds away its fields', async () => {
    render(
      <PageSection id="contact" icon={MapPin} label="Contact information">
        <label>
          Address <input />
        </label>
      </PageSection>,
    );
    const toggle = screen.getByRole('button', { name: 'Contact information' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('Address')).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText('Address')).not.toBeInTheDocument();
  });
});

describe('PublishStatus', () => {
  it('shows live with the last published time, or the draft state', () => {
    const { rerender } = render(
      <PublishStatus state="live" publishedAt="2026-11-21T09:57:00.000Z" />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Live');
    expect(screen.getByRole('status')).toHaveTextContent('Last published 21 Nov 2026');
    rerender(<PublishStatus state="unsaved" publishedAt={null} />);
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved edits');
    expect(screen.getByRole('status')).toHaveTextContent('Not published yet');
    rerender(<PublishStatus state="draft" publishedAt={null} />);
    expect(screen.getByRole('status')).toHaveTextContent('Draft differs from live site');
  });
});

describe('PageTabs', () => {
  it('marks the active tab, switches on click and flags tabs with errors', async () => {
    const onChange = vi.fn();
    render(
      <PageTabs
        tabs={[
          { key: 'slides', label: 'Hero Slides', icon: Layers },
          { key: 'stats', label: 'Statistics', icon: Layers },
        ]}
        active="slides"
        onChange={onChange}
        withErrors={new Set(['stats'])}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Hero Slides' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const stats = screen.getByRole('tab', { name: /Statistics/ });
    expect(stats).toHaveTextContent('(has errors)');
    await userEvent.click(stats);
    expect(onChange).toHaveBeenCalledWith('stats');
  });
});

describe('Switch', () => {
  it('toggles and is named for screen readers', async () => {
    const onChange = vi.fn();
    render(<Switch checked label="Enabled" srLabel="Slide 1 enabled" onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Slide 1 enabled' });
    expect(sw).toBeChecked();
    await userEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe('ListItemCard', () => {
  it('shows its fields when open, a switch when given one, and a named drag handle', async () => {
    const onToggle = vi.fn();
    const onKeyDown = vi.fn();
    const { rerender } = render(
      <ListItemCard
        id="s-0"
        title="Slide 1"
        open
        onToggle={onToggle}
        enabled
        onEnabledChange={() => {}}
        handleProps={{ onKeyDown }}
      >
        <p>Fields here</p>
      </ListItemCard>,
    );
    expect(screen.getByText('Fields here')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Slide 1 enabled' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Slide 1' }));
    expect(onToggle).toHaveBeenCalled();
    screen.getByRole('button', { name: /Reorder Slide 1/ }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onKeyDown).toHaveBeenCalled();
    rerender(
      <ListItemCard id="s-0" title="Slide 1" open={false} onToggle={onToggle} handleProps={{}}>
        <p>Fields here</p>
      </ListItemCard>,
    );
    expect(screen.queryByText('Fields here')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });
});
