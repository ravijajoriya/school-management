import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MapPin } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { PageSection, PublishStatus } from './EditorParts';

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
