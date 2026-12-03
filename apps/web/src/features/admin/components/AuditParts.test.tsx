import type { AuditLogItem } from '@school/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionBadge,
  AuditCard,
  AuditDetails,
  AuditFilters,
  type AuditFilterValues,
} from './AuditParts';

const log = (over: Partial<AuditLogItem> = {}): AuditLogItem => ({
  id: 'a1',
  action: 'auth.login_succeeded',
  entityType: 'user',
  entityId: 'u-123',
  user: { id: 'u1', fullName: 'Office Assistant (demo)' },
  beforeJson: null,
  afterJson: { sessionId: 's-1' },
  reason: null,
  ipAddress: '::1',
  userAgent: 'Mozilla/5.0 Test',
  createdAt: '2026-12-04T00:21:00.000Z',
  ...over,
});

describe('ActionBadge', () => {
  it('labels known actions and makes unknown codes readable', () => {
    const { rerender } = render(<ActionBadge action="auth.login_succeeded" />);
    expect(screen.getByText('Signed in')).toBeInTheDocument();
    rerender(<ActionBadge action="media.uploaded" />);
    expect(screen.getByText('Media uploaded')).toBeInTheDocument();
  });
});

describe('AuditCard', () => {
  it('shows action, time, who, record and IP, and opens the details', async () => {
    const onDetails = vi.fn();
    render(
      <ul>
        <AuditCard log={log()} onDetails={onDetails} />
      </ul>,
    );
    expect(screen.getByText('Signed in')).toBeInTheDocument();
    expect(screen.getByText('Office Assistant (demo)')).toBeInTheDocument();
    expect(screen.getByText('user')).toBeInTheDocument();
    expect(screen.getByText('::1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(onDetails).toHaveBeenCalled();
  });

  it('says so when no user is recorded', () => {
    render(
      <ul>
        <AuditCard log={log({ user: null, ipAddress: null })} onDetails={() => {}} />
      </ul>,
    );
    expect(screen.getByText('System / unknown')).toBeInTheDocument();
  });
});

describe('AuditDetails', () => {
  it('shows every recorded field, read-only', () => {
    render(<AuditDetails log={log({ reason: 'Forgot password' })} onClose={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Audit entry' });
    expect(dialog).toHaveTextContent('auth.login_succeeded');
    expect(dialog).toHaveTextContent('u-123');
    expect(dialog).toHaveTextContent('Forgot password');
    expect(dialog).toHaveTextContent('Mozilla/5.0 Test');
    expect(dialog).toHaveTextContent('"sessionId": "s-1"');
    expect(dialog.querySelectorAll('input, textarea')).toHaveLength(0);
  });
});

describe('AuditFilters', () => {
  it('applies on submit and clears everything', async () => {
    const onApply = vi.fn();
    const onClear = vi.fn();
    function Harness() {
      const [draft, setDraft] = useState<AuditFilterValues>({ action: '', from: '', to: '' });
      return (
        <AuditFilters
          draft={draft}
          applied={{ action: '', from: '', to: '' }}
          open
          onToggle={() => {}}
          onChange={setDraft}
          onApply={() => onApply(draft)}
          onClear={onClear}
        />
      );
    }
    render(<Harness />);
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Action'), 'login');
    await userEvent.click(screen.getByRole('button', { name: 'Apply Filters' }));
    expect(onApply).toHaveBeenCalledWith({ action: 'login', from: '', to: '' });
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClear).toHaveBeenCalled();
  });
});
