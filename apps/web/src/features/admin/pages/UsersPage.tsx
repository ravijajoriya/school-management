import { PERMISSIONS, USER_STATUSES, type UserListItem, type UserStatus } from '@school/shared';
import { KeyRound, Mail, Pencil, Phone, UserRoundCheck, UserRoundX, Users } from 'lucide-react';
import { useState } from 'react';
import { Alert, Button, EmptyState, PageSpinner, Pagination } from '@/components/ui';
import { IconSelect, RowMenu, SearchBox, type RowMenuItem } from '@/components/common/ListParts';
import { PermissionGate } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { useConfirm } from '@/lib/dialogs';
import { USER_STATUS_LABEL, formatDateTime } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { usePagination } from '@/lib/use-pagination';
import { useResetPassword, useRoles, useUpdateUser, useUsers } from '../api';
import { TemporaryPasswordModal } from '../components/TemporaryPasswordModal';
import { UserFormModal, type UserFormResult } from '../components/UserFormModal';
import {
  AddUserButton,
  PasswordPendingBadge,
  RoleChips,
  UserCard,
  UserStatusBadge,
  UsersHero,
  UsersSurface,
} from '../components/UserParts';

const FIELD =
  '[&_:is(input,select)]:!h-11 [&_:is(input,select)]:!rounded-xl [&_:is(input,select)]:!border-[#E4E7F2] [&_:is(input,select)]:!text-[#142447] [&_:is(input,select)]:focus:!border-[#9254E8] [&_:is(input,select)]:focus:!ring-[#9254E8]/30';
const NEXT =
  'bg-gradient-to-r from-[#7138D4] to-[#9254E8] !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8] disabled:!from-[#A68AE0] disabled:!to-[#B79BEA]';

export function UsersPage() {
  const { can, user: me } = useAuth();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [roleId, setRoleId] = useState('');
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const debouncedSearch = useDebouncedValue(search);

  const users = useUsers({
    search: debouncedSearch,
    status: status || undefined,
    roleId,
    page,
    pageSize,
  });
  const roles = useRoles(can(PERMISSIONS.ROLES_READ));
  const updateUser = useUpdateUser();
  const resetPassword = useResetPassword();

  const [editing, setEditing] = useState<UserListItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [tempPassword, setTempPassword] = useState<{ name: string; password: string } | null>(null);

  const handleDone = (result: UserFormResult) => {
    setEditing(null);
    setCreating(false);
    if (result.temporaryPassword) {
      setTempPassword({ name: result.userName, password: result.temporaryPassword });
    } else {
      setNotice({ tone: 'success', text: `Saved changes for ${result.userName}.` });
    }
  };

  /** Same rules as the edit dialog: needs users.update, and never on your own account. */
  const actionsFor = (u: UserListItem): RowMenuItem[] => {
    const items: RowMenuItem[] = [];
    const canUpdate = can(PERMISSIONS.USERS_UPDATE);
    const isSelf = me?.id === u.id;
    if (canUpdate)
      items.push({
        label: 'Edit user',
        icon: Pencil,
        onSelect: () => {
          setNotice(null);
          setEditing(u);
        },
      });
    if (canUpdate && !isSelf) {
      items.push({
        label: 'Reset password',
        icon: KeyRound,
        onSelect: async () => {
          if (
            !(await confirm({
              title: `Reset the password for ${u.fullName}?`,
              message: `They will be signed out everywhere.`,
              confirmLabel: 'Reset password',
              tone: 'danger',
            }))
          )
            return;
          setNotice(null);
          try {
            const res = await resetPassword.mutateAsync(u.id);
            setTempPassword({ name: u.fullName, password: res.temporaryPassword });
          } catch (e) {
            setNotice({ tone: 'error', text: errorMessages(e)[0] });
          }
        },
      });
      const activate = u.status !== 'ACTIVE';
      const verb = u.status === 'LOCKED' ? 'Unlock' : activate ? 'Activate' : 'Deactivate';
      items.push({
        label: verb,
        icon: activate ? UserRoundCheck : UserRoundX,
        danger: !activate,
        onSelect: async () => {
          if (
            !(await confirm({
              title: `${verb} ${u.fullName}?`,
              message: activate
                ? 'They will be able to sign in again.'
                : 'They will be signed out and cannot sign in until reactivated.',
              confirmLabel: verb,
              tone: activate ? undefined : 'danger',
            }))
          )
            return;
          setNotice(null);
          try {
            await updateUser.mutateAsync({ id: u.id, status: activate ? 'ACTIVE' : 'INACTIVE' });
            setNotice({
              tone: 'success',
              text: `${u.fullName} is now ${activate ? 'active' : 'inactive'}.`,
            });
          } catch (e) {
            setNotice({ tone: 'error', text: errorMessages(e)[0] });
          }
        },
      });
    }
    if (u.email) items.push({ label: 'Send email', icon: Mail, href: `mailto:${u.email}` });
    if (u.phone) items.push({ label: 'Call', icon: Phone, href: `tel:${u.phone}` });
    return items;
  };

  const resetPage =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      setPage(1);
    };

  return (
    <div className="max-w-6xl">
      <UsersHero />
      <PermissionGate permissions={[PERMISSIONS.USERS_CREATE]}>
        <AddUserButton onClick={() => setCreating(true)} />
      </PermissionGate>

      <UsersSurface className={`mb-3 space-y-2.5 p-3 sm:mb-4 sm:p-4 ${FIELD}`}>
        <SearchBox
          placeholder="Search name, email or phone"
          value={search}
          onChange={(e) => resetPage(setSearch)(e.target.value)}
          aria-label="Search users"
        />
        <div className={`grid gap-2.5 ${roles.data ? 'min-[360px]:grid-cols-2' : ''} sm:max-w-lg`}>
          <IconSelect
            value={status}
            onChange={(e) => resetPage(setStatus)(e.target.value as UserStatus | '')}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {USER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {USER_STATUS_LABEL[s]}
              </option>
            ))}
          </IconSelect>
          {roles.data && (
            <IconSelect
              value={roleId}
              onChange={(e) => resetPage(setRoleId)(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              {roles.data.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </IconSelect>
          )}
        </div>
      </UsersSurface>

      {notice && (
        <div className="mb-3 sm:mb-4" role={notice.tone === 'success' ? 'status' : undefined}>
          <Alert tone={notice.tone === 'success' ? 'success' : undefined}>{notice.text}</Alert>
        </div>
      )}

      {users.isLoading ? (
        <PageSpinner />
      ) : users.isError ? (
        <Alert>{errorMessages(users.error)[0]}</Alert>
      ) : !users.data?.items.length ? (
        <UsersSurface>
          <EmptyState
            icon={Users}
            title="No users found"
            description="Try a different search or filter."
          />
        </UsersSurface>
      ) : (
        <>
          <ul className="space-y-3.5 md:hidden" aria-label="Users">
            {users.data.items.map((u) => (
              <UserCard key={u.id} user={u} actions={actionsFor(u)} />
            ))}
          </ul>
          <UsersSurface className="hidden p-2 md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-sm text-[#142447]">
                <thead className="bg-[#F1E8FF]/70 text-left">
                  <tr className="[&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold [&>th:first-child]:rounded-l-xl [&>th:last-child]:rounded-r-xl">
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Roles</th>
                    <th>Status</th>
                    <th>Last sign-in</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-[#EEF0F7]">
                  {users.data.items.map((u) => {
                    const more = actionsFor(u).filter((a) => a.label !== 'Edit user');
                    return (
                      <tr key={u.id} className="[&>td]:px-4 [&>td]:py-3 [&>td]:align-top">
                        <td>
                          <div className="font-semibold">{u.fullName}</div>
                          {u.mustChangePassword && (
                            <div className="mt-1">
                              <PasswordPendingBadge />
                            </div>
                          )}
                        </td>
                        <td className="text-[#53617A]">
                          {u.email && <div>{u.email}</div>}
                          {u.phone && <div>{u.phone}</div>}
                        </td>
                        <td>
                          <RoleChips roles={u.roles} />
                        </td>
                        <td>
                          <UserStatusBadge status={u.status} />
                        </td>
                        <td className="text-[#53617A]">{formatDateTime(u.lastLoginAt)}</td>
                        <td className="whitespace-nowrap text-right">
                          <span className="inline-flex items-center gap-1">
                            <PermissionGate permissions={[PERMISSIONS.USERS_UPDATE]}>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="!text-[#7138D4] hover:!bg-[#F1E8FF]"
                                onClick={() => {
                                  setNotice(null);
                                  setEditing(u);
                                }}
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                              </Button>
                            </PermissionGate>
                            {more.length > 0 && (
                              <RowMenu horizontal label="More actions" items={more} />
                            )}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </UsersSurface>
        </>
      )}
      {users.data && users.data.total > 0 && (
        <UsersSurface className="mt-3.5 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={users.data.page}
            totalPages={users.data.totalPages}
            total={users.data.total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            nextClassName={NEXT}
          />
        </UsersSurface>
      )}

      {creating && <UserFormModal open onClose={() => setCreating(false)} onDone={handleDone} />}
      {editing && (
        <UserFormModal open onClose={() => setEditing(null)} user={editing} onDone={handleDone} />
      )}
      {tempPassword && (
        <TemporaryPasswordModal
          open
          onClose={() => setTempPassword(null)}
          userName={tempPassword.name}
          password={tempPassword.password}
        />
      )}
    </div>
  );
}
