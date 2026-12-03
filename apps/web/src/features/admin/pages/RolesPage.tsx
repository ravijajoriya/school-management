import { zodResolver } from '@hookform/resolvers/zod';
import {
  PERMISSIONS,
  createRoleSchema,
  type CreateRoleInput,
  type PermissionItem,
  type RoleItem,
} from '@school/shared';
import { Check, Crown, Info, Trash2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, Button, Field, Input, Modal, PageSpinner } from '@/components/ui';
import { PermissionGate } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import {
  useCreateRole,
  useDeleteRole,
  usePermissions,
  useRoles,
  useSetRolePermissions,
} from '../api';
import { useConfirm } from '@/lib/dialogs';
import { useMediaQuery } from '@/lib/use-media-query';
import {
  NewRoleButton,
  PermissionModule,
  RoleList,
  RolesHero,
  RolesSurface,
} from '../components/RoleParts';

export function RolesPage() {
  const roles = useRoles();
  const permissions = usePermissions();
  const [chosenId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const wide = useMediaQuery('(min-width: 1024px)');
  const details = useRef<HTMLDivElement>(null);
  // Default to the first role until the user picks one (or after the chosen one is deleted).
  const selectedId = roles.data?.find((r) => r.id === chosenId)?.id ?? roles.data?.[0]?.id ?? null;

  if (roles.isLoading || permissions.isLoading) return <PageSpinner />;
  if (roles.isError || permissions.isError) {
    return <Alert>{errorMessages(roles.error ?? permissions.error)[0]}</Alert>;
  }

  const selected = roles.data?.find((r) => r.id === selectedId) ?? null;
  const pick = (id: string) => {
    setSelectedId(id);
    // On a phone the details sit below the list: bring them into view.
    if (!wide)
      requestAnimationFrame(() =>
        details.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
  };

  return (
    <div className="max-w-6xl">
      <RolesHero />
      <PermissionGate permissions={[PERMISSIONS.ROLES_MANAGE]}>
        <NewRoleButton onClick={() => setCreating(true)} />
      </PermissionGate>
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start [&>*]:min-w-0">
        <RoleList roles={roles.data ?? []} selectedId={selectedId} onSelect={pick} />
        <div ref={details} className="scroll-mt-4">
          {selected && (
            <RoleEditor
              key={selected.id + selected.permissionCodes.join(',')}
              role={selected}
              permissions={permissions.data ?? []}
              onDeleted={() => setSelectedId(null)}
            />
          )}
        </div>
      </div>

      {creating && (
        <CreateRoleModal
          open
          onClose={() => setCreating(false)}
          onCreated={(role) => {
            setCreating(false);
            pick(role.id);
          }}
        />
      )}
    </div>
  );
}

function RoleEditor({
  role,
  permissions,
  onDeleted,
}: {
  role: RoleItem;
  permissions: PermissionItem[];
  onDeleted: () => void;
}) {
  const confirm = useConfirm();
  const { can } = useAuth();
  const savePermissions = useSetRolePermissions();
  const deleteRole = useDeleteRole();
  const [selected, setSelected] = useState<Set<string>>(() => new Set(role.permissionCodes));
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  const editable = can(PERMISSIONS.ROLES_MANAGE) && !role.permissionsLocked;
  const dirty =
    selected.size !== role.permissionCodes.length ||
    role.permissionCodes.some((c) => !selected.has(c));

  const grouped = useMemo(() => {
    const map = new Map<string, PermissionItem[]>();
    for (const p of permissions) map.set(p.module, [...(map.get(p.module) ?? []), p]);
    return [...map.entries()];
  }, [permissions]);
  const allOpen = grouped.length > 0 && grouped.every(([m]) => open.has(m));

  const toggle = (code: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(code);
      else next.delete(code);
      return next;
    });
  const toggleOpen = (m: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(m)) next.delete(m);
      else next.add(m);
      return next;
    });

  const onSave = async () => {
    setMessage(null);
    try {
      await savePermissions.mutateAsync({ id: role.id, permissionCodes: [...selected] });
      setMessage({
        tone: 'success',
        text: 'Permissions saved. Changes apply to users immediately.',
      });
    } catch (error) {
      setMessage({ tone: 'error', text: errorMessages(error)[0] });
    }
  };

  const onDelete = async () => {
    if (
      !(await confirm({
        title: `Delete the role "${role.name}"?`,
        confirmLabel: 'Delete',
        tone: 'danger',
      }))
    )
      return;
    try {
      await deleteRole.mutateAsync(role.id);
      onDeleted();
    } catch (error) {
      setMessage({ tone: 'error', text: errorMessages(error)[0] });
    }
  };

  const granted = role.permissionsLocked ? permissions.length : selected.size;

  return (
    <RolesSurface>
      <div className="p-3.5 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <h2 className="min-w-0 text-[21px] font-bold leading-tight text-[#182447] sm:text-2xl">
            {role.name}
          </h2>
          {role.isSystem && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[12.5px] font-semibold text-[#15803D]">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" /> System role
            </span>
          )}
        </div>
        {role.description && (
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#596579]">{role.description}</p>
        )}
        <p className="mt-1 font-mono text-[12.5px] text-[#596579]">{role.code}</p>
        {can(PERMISSIONS.ROLES_MANAGE) && !role.isSystem && (
          <button
            type="button"
            onClick={() => void onDelete()}
            disabled={deleteRole.isPending}
            className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-[14px] font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete role
          </button>
        )}

        <div className="mt-3 space-y-3">
          {message && (
            <div role={message.tone === 'success' ? 'status' : undefined}>
              <Alert tone={message.tone}>{message.text}</Alert>
            </div>
          )}
          {role.permissionsLocked && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#CFE0FB] bg-[#EAF1FF]/80 p-3.5">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#2459D6]" aria-hidden="true" />
              <p className="text-[14px] leading-relaxed text-[#1E3A8A]">
                The Administrator role always has every permission and cannot be changed.
              </p>
            </div>
          )}
          {!editable && !role.permissionsLocked && (
            <p className="text-[13px] text-[#596579]">
              You can view this role's permissions but not change them.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EEF0F7] pt-4">
          <h3 className="mr-auto text-[17px] font-bold text-[#182447]">Permissions</h3>
          <span className="rounded-full bg-[#F1E8FF] px-3 py-1 text-[12.5px] font-semibold text-[#7138D4]">
            {grouped.length} modules · {granted} of {permissions.length} granted
          </span>
          <button
            type="button"
            onClick={() => setOpen(allOpen ? new Set() : new Set(grouped.map(([m]) => m)))}
            className="h-9 rounded-lg px-2 text-[13.5px] font-semibold text-[#7138D4] hover:bg-[#F1E8FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9254E8]"
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
        <div className="mt-3 space-y-2.5">
          {grouped.map(([module, items]) => (
            <PermissionModule
              key={module}
              module={module}
              items={items}
              granted={selected}
              editable={editable}
              locked={role.permissionsLocked}
              open={open.has(module)}
              onToggleOpen={() => toggleOpen(module)}
              onToggle={toggle}
            />
          ))}
        </div>
      </div>
      {editable && (
        <div className="sticky -bottom-8 z-10 -mb-px grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2.5 rounded-b-[20px] border-t border-[#E4E7F2] bg-white/95 p-3 backdrop-blur sm:-bottom-6 sm:flex sm:justify-end sm:px-5">
          <Button
            variant="secondary"
            disabled={!dirty || savePermissions.isPending}
            onClick={() => setSelected(new Set(role.permissionCodes))}
            className="!h-11 !rounded-xl !border-[#D9C8F7] text-[15px] !font-semibold !text-[#182447]"
          >
            Discard
          </Button>
          <Button
            disabled={!dirty}
            loading={savePermissions.isPending}
            onClick={() => void onSave()}
            className="!h-11 !rounded-xl bg-gradient-to-r from-[#7138D4] to-[#9254E8] text-[15px] !font-semibold !text-white shadow-md !shadow-[#7138D4]/25 hover:from-[#6330BF] hover:to-[#8445DC] focus-visible:!ring-[#9254E8]"
          >
            {!savePermissions.isPending && (
              <Check className="hidden h-5 w-5 min-[400px]:block" aria-hidden="true" />
            )}
            <span className="max-[379px]:hidden">Save permissions</span>
            <span className="min-[380px]:hidden">Save</span>
          </Button>
        </div>
      )}
    </RolesSurface>
  );
}

function CreateRoleModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (role: RoleItem) => void;
}) {
  const createRole = useCreateRole();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<CreateRoleInput>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: { code: '', name: '', description: '' },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      onCreated(await createRole.mutateAsync(values));
    } catch (error) {
      const { fields, general } = splitFieldErrors(error);
      Object.entries(fields).forEach(([k, message]) =>
        setError(k as keyof CreateRoleInput, { message }),
      );
      if (general.length) setServerError(general[0]);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New role"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSubmit} loading={formState.isSubmitting}>
            Create role
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <Alert>{serverError}</Alert>}
        <Field label="Name" htmlFor="name" error={errors.name?.message} required>
          <Input
            id="name"
            placeholder="e.g. Accountant"
            invalid={!!errors.name}
            {...register('name')}
          />
        </Field>
        <Field
          label="Code"
          htmlFor="code"
          error={errors.code?.message}
          hint="Capital letters, digits and underscores, e.g. ACCOUNTANT"
          required
        >
          <Input id="code" placeholder="ACCOUNTANT" invalid={!!errors.code} {...register('code')} />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description?.message}>
          <Input id="description" {...register('description')} />
        </Field>
        <p className="text-xs text-ink-muted">After creating the role, choose its permissions.</p>
      </form>
    </Modal>
  );
}
