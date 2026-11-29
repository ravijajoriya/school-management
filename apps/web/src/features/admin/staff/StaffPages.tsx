import { zodResolver } from '@hookform/resolvers/zod';
import {
  EMPLOYEE_DOCUMENT_TYPES,
  EMPLOYEE_STATUS_LABELS,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  PERMISSIONS,
  createEmployeeSchema,
  type CreateEmployeeInput,
  type EmployeeDetail,
  type EmployeeStatus,
} from '@school/shared';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CalendarDays,
  CalendarOff,
  FileText,
  IdCard,
  Link2,
  Mail,
  Pencil,
  Phone,
  Plus,
  ToggleLeft,
  Unlink,
  UserPlus,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  PageSpinner,
  Pagination,
  Select,
} from '@/components/ui';
import { PermissionGate } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages, splitFieldErrors } from '@/lib/api-client';
import { todayIso } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { useRoles, useUsers } from '../api';
import { LeaveHistoryCard } from '@/features/leave/LeaveHistoryCard';
import { DocumentsPanel } from '../components/DocumentsPanel';
import { RoleCheckboxes } from '../components/RoleCheckboxes';
import { TemporaryPasswordModal } from '../components/TemporaryPasswordModal';
import {
  useCreateEmployeeLogin,
  useEmployee,
  useEmployees,
  useLinkEmployeeUser,
  useSaveEmployee,
  useStaffDepartments,
  useStaffRoleOptions,
} from '../people-api';
import { usePagination } from '@/lib/use-pagination';
import { useConfirm } from '@/lib/dialogs';
import { HeroCard, StaffIllustration } from '@/components/common/HeroCard';
import {
  CountBar,
  FilterCard,
  IconSelect,
  InitialsAvatar,
  SearchBox,
  TonePill,
} from '@/components/common/ListParts';
import { ExportButtons } from '@/features/reports/components/ExportButtons';
import { useViewMode } from '@/lib/use-view-mode';
import { StaffCard, StaffMenu, StaffStatusPill, StaffTile } from './StaffListParts';
import { leaveText } from './staff-format';
import { BasicInfoCard, ThisYearCard } from './StaffDetailParts';
import { SectionCard } from '@/components/common/SectionCard';

export function EmployeesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<EmployeeStatus | ''>('ACTIVE');
  const [onLeave, setOnLeave] = useState(false);
  const [roleId, setRoleId] = useState('');
  const [view, setView] = useViewMode('staff');
  const roles = useStaffRoleOptions();
  const role = roles.data?.find((r) => r.id === roleId);
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const [adding, setAdding] = useState(false);
  const list = useEmployees({
    search: useDebouncedValue(search),
    status: status || undefined,
    onLeave: onLeave || undefined,
    roleId: roleId || undefined,
    page,
    pageSize,
  });
  const reset =
    <T,>(fn: (v: T) => void) =>
    (v: T) => {
      fn(v);
      setPage(1);
    };
  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  return (
    <div className="mx-auto max-w-7xl">
      <HeroCard
        title="Staff"
        description="Teaching and non-teaching staff records. Staff on leave today are listed first."
        illustration={<StaffIllustration />}
      />

      {/* One row on phones too: CSV and Excel on the left, Add staff member on the right. */}
      <div className="mb-3 flex items-center gap-1.5 sm:mb-4 sm:gap-3 [&_button]:gap-1.5 [&_button]:whitespace-nowrap [&_button]:px-2.5 [&_button]:text-[13px] sm:[&_button]:gap-2 sm:[&_button]:px-4 sm:[&_button]:text-sm">
        <ExportButtons
          size="md"
          report="staff"
          className="flex shrink-0 items-center gap-1.5 sm:gap-3"
          params={{
            status: status || undefined,
            roleId: roleId || undefined,
            onLeave: onLeave ? 'true' : undefined,
          }}
        />
        <PermissionGate permissions={[PERMISSIONS.EMPLOYEES_MANAGE]}>
          <Button onClick={() => setAdding(true)} className="ml-auto shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add staff member
          </Button>
        </PermissionGate>
      </div>

      <FilterCard id="staff-filters">
        <SearchBox
          className="col-span-2"
          placeholder="Name, code, designation or phone"
          value={search}
          onChange={(e) => reset(setSearch)(e.target.value)}
          aria-label="Search staff"
        />
        <IconSelect
          value={status}
          onChange={(e) => reset(setStatus)(e.target.value as EmployeeStatus | '')}
          aria-label="Filter by status"
        >
          <option value="">Any status</option>
          {EMPLOYEE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {EMPLOYEE_STATUS_LABELS[st]}
            </option>
          ))}
        </IconSelect>
        <IconSelect
          value={roleId}
          onChange={(e) => reset(setRoleId)(e.target.value)}
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          {roles.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.userCount})
            </option>
          ))}
        </IconSelect>
        <div className="col-span-2 flex items-center px-1 lg:col-span-4">
          <Checkbox
            label="On leave today"
            checked={onLeave}
            onChange={(e) => reset(setOnLeave)(e.target.checked)}
          />
        </div>
      </FilterCard>

      {role && role.usersWithoutStaff.length > 0 && (
        <div className="mb-3 sm:mb-4">
          <Alert tone="info">
            {role.usersWithoutStaff.length} of {role.userCount} user
            {role.userCount === 1 ? '' : 's'} with the {role.name} role{' '}
            {role.usersWithoutStaff.length === 1 ? 'has' : 'have'} no staff record, so{' '}
            {role.usersWithoutStaff.length === 1 ? "isn't" : "aren't"} listed here:{' '}
            <strong>
              {role.usersWithoutStaff
                .map((u) => `${u.fullName}${u.login ? ` (${u.login})` : ''}`)
                .join(', ')}
            </strong>
            . To list them, add a staff record and use “Link existing login” on it.
          </Alert>
        </div>
      )}

      <CountBar
        icon={UsersRound}
        title={`${total.toLocaleString('en-IN')} Staff Member${total === 1 ? '' : 's'}`}
        view={view}
        onViewChange={setView}
      />

      {list.isLoading ? (
        <PageSpinner />
      ) : !items.length ? (
        <Card>
          <EmptyState
            icon={onLeave ? CalendarOff : UsersRound}
            title={
              onLeave
                ? 'Nobody is on leave today'
                : role
                  ? `No ${status ? `${EMPLOYEE_STATUS_LABELS[status].toLowerCase()} ` : ''}staff with the ${role.name} role`
                  : 'No staff found'
            }
          />
        </Card>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((e) => (
            <StaffTile key={e.id} employee={e} />
          ))}
        </div>
      ) : (
        <>
          <div className="space-y-2.5 md:hidden">
            {items.map((e) => (
              <StaffCard key={e.id} employee={e} />
            ))}
          </div>
          <Card className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-sm">
              <thead className="bg-surface text-left text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Designation</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Login / role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-2 py-3" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((e) => (
                  <tr
                    key={e.id}
                    className={`cursor-pointer hover:bg-surface/60 ${e.onLeave ? 'bg-orange-50/50' : ''}`}
                    onClick={() => navigate(`/admin/staff/${e.id}`)}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <InitialsAvatar name={e.fullName} className="h-9 w-9 text-xs" />
                        <div className="min-w-0">
                          <Link
                            to={`/admin/staff/${e.id}`}
                            className="font-semibold text-brand-navy hover:underline"
                            onClick={(ev) => ev.stopPropagation()}
                          >
                            {e.fullName}
                          </Link>
                          <div className="text-xs text-ink-muted">{e.employeeCode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <TonePill>{e.designation}</TonePill>
                      {e.department && (
                        <div className="mt-0.5 text-xs text-ink-muted">{e.department}</div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">
                      <div className="text-ink">{e.phone ?? '—'}</div>
                      {e.email && <div className="text-xs">{e.email}</div>}
                    </td>
                    <td className="px-4 py-2.5">
                      {e.user ? (
                        <div className="flex flex-wrap gap-1">
                          {e.roles.length ? (
                            e.roles.map((r) => (
                              <Badge key={r.id} tone="navy">
                                {r.name}
                              </Badge>
                            ))
                          ) : (
                            <Badge tone="green">Yes</Badge>
                          )}
                        </div>
                      ) : (
                        <Badge tone="gray">No login</Badge>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <StaffStatusPill employee={e} />
                      {e.onLeave && (
                        <div className="mt-0.5 text-xs text-ink-muted">{leaveText(e.onLeave)}</div>
                      )}
                    </td>
                    <td className="px-2 py-2.5" onClick={(ev) => ev.stopPropagation()}>
                      <StaffMenu employee={e} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      {list.data && total > 0 && (
        <Card className="mt-3 sm:mt-4">
          <Pagination
            className="py-3.5"
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={total}
            onChange={setPage}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </Card>
      )}
      {adding && (
        <EmployeeFormModal
          onClose={() => setAdding(false)}
          onSaved={(id) => navigate(`/admin/staff/${id}`)}
        />
      )}
    </div>
  );
}

function EmployeeFormModal({
  employee,
  onClose,
  onSaved,
}: {
  employee?: EmployeeDetail;
  onClose: () => void;
  onSaved?: (id: string) => void;
}) {
  const save = useSaveEmployee();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, control, handleSubmit, setError, setValue, formState } =
    useForm<CreateEmployeeInput>({
      resolver: zodResolver(createEmployeeSchema),
      defaultValues: {
        employeeCode: employee?.employeeCode ?? '',
        firstName: employee?.firstName ?? '',
        lastName: employee?.lastName ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        dateOfBirth: employee?.dateOfBirth ?? '',
        joiningDate: employee?.joiningDate ?? todayIso(),
        designation: employee?.designation ?? '',
        department: employee?.department ?? '',
        employmentType: employee?.employmentType ?? '',
        status: employee?.status ?? 'ACTIVE',
        licenceNumber: employee?.licenceNumber ?? '',
        licenceExpiry: employee?.licenceExpiry ?? '',
      },
    });
  const { errors } = formState;
  const designation = useWatch({ control, name: 'designation' }) ?? '';
  const showLicence = /driver/i.test(designation) || !!employee?.licenceNumber;
  const status = useWatch({ control, name: 'status' });
  const departments = useStaffDepartments();
  const [newDepartment, setNewDepartment] = useState(false);
  // Existing departments, plus this person's own if it is not among them yet.
  const departmentOptions = [
    ...new Set([
      ...(departments.data ?? []),
      ...(employee?.department ? [employee.department] : []),
    ]),
  ].sort((a, b) => a.localeCompare(b));
  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const nullable = (v: string | undefined) => (employee ? (v ? v : null) : v);
      const payload = employee
        ? {
            ...values,
            lastName: nullable(values.lastName as string),
            email: nullable(values.email as string),
            phone: nullable(values.phone as string),
            dateOfBirth: nullable(values.dateOfBirth as string),
            department: nullable(values.department as string),
            employmentType: nullable(values.employmentType as string),
            licenceNumber: nullable(values.licenceNumber as string),
            licenceExpiry: nullable(values.licenceExpiry as string),
          }
        : values;
      const saved = await save.mutateAsync({
        id: employee?.id,
        ...(payload as CreateEmployeeInput),
      });
      onSaved?.(saved.id);
      onClose();
    } catch (error) {
      const { fields, general } = splitFieldErrors(error);
      Object.entries(fields).forEach(([k, message]) =>
        setError(k as keyof CreateEmployeeInput, { message }),
      );
      setServerError(general[0] ?? null);
    }
  });
  const leadIcon = '!pl-10';
  // Date fields: our calendar icon on the left; the browser's own picker button is stretched
  // invisibly over the whole field, so a tap anywhere opens the picker.
  const dateField = `${leadIcon} relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`;
  return (
    <Modal
      open
      onClose={onClose}
      title={employee ? `Edit ${employee.fullName}` : 'Add staff member'}
      description={employee ? 'Update this staff profile.' : 'Create a new staff profile.'}
      icon={employee ? Pencil : UserPlus}
      tone="blue"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            loading={formState.isSubmitting}
            className="flex-1 sm:flex-none"
          >
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-3 sm:space-y-4" noValidate>
        {serverError && <Alert>{serverError}</Alert>}

        <SectionCard icon={UserRound} title="Personal details" dense>
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" htmlFor="e-first" error={errors.firstName?.message} required>
              <Input id="e-first" placeholder="Enter first name" {...register('firstName')} />
            </Field>
            <Field label="Last name" htmlFor="e-last" error={errors.lastName?.message}>
              <Input id="e-last" placeholder="Enter last name" {...register('lastName')} />
            </Field>
            <div className="col-span-2">
              <Field label="Date of birth" htmlFor="e-dob" error={errors.dateOfBirth?.message}>
                <Lead icon={CalendarDays}>
                  <Input
                    id="e-dob"
                    type="date"
                    className={dateField}
                    {...register('dateOfBirth')}
                  />
                </Lead>
              </Field>
            </div>
          </div>
        </SectionCard>

        <SectionCard icon={Briefcase} title="Employment details" tone="violet" dense>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Designation"
              htmlFor="e-desig"
              error={errors.designation?.message}
              required
            >
              <Input id="e-desig" placeholder="e.g. TGT Maths" {...register('designation')} />
            </Field>
            <Field label="Department" htmlFor="e-dept" error={errors.department?.message}>
              {newDepartment ? (
                <Input
                  id="e-dept"
                  placeholder="New department"
                  autoFocus
                  {...register('department')}
                />
              ) : (
                <Select
                  id="e-dept"
                  {...register('department', {
                    onChange: (ev: { target: { value: string } }) => {
                      if (ev.target.value === NEW_DEPARTMENT) {
                        setValue('department', '');
                        setNewDepartment(true);
                      }
                    },
                  })}
                >
                  <option value="">Select</option>
                  {departmentOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  <option value={NEW_DEPARTMENT}>+ New department…</option>
                </Select>
              )}
            </Field>
            <Field label="Employment type" htmlFor="e-type">
              <Select id="e-type" {...register('employmentType')}>
                <option value="">Select type</option>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {EMPLOYMENT_TYPE_LABELS[t]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Joining date"
              htmlFor="e-join"
              error={errors.joiningDate?.message}
              required
            >
              <Lead icon={CalendarDays}>
                <Input id="e-join" type="date" className={dateField} {...register('joiningDate')} />
              </Lead>
            </Field>
            {employee && (
              <Field label="Employee code" htmlFor="e-code" error={errors.employeeCode?.message}>
                <Input id="e-code" {...register('employeeCode')} />
              </Field>
            )}
          </div>
          {showLicence && (
            <fieldset className="mt-3 rounded-xl border border-gray-200 p-3 sm:p-4">
              <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold text-brand-navy">
                <IdCard className="h-4 w-4" aria-hidden="true" /> Driving licence
              </legend>
              <p className="mb-3 text-xs text-ink-muted">
                Needed before a driver can be put on a vehicle. A licence expiring within 30 days is
                flagged on the Vehicles page.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Licence number"
                  htmlFor="e-licence"
                  error={errors.licenceNumber?.message}
                >
                  <Input
                    id="e-licence"
                    placeholder="RJ14 20190012345"
                    {...register('licenceNumber')}
                  />
                </Field>
                <Field
                  label="Valid until"
                  htmlFor="e-licence-exp"
                  error={errors.licenceExpiry?.message}
                >
                  <Input id="e-licence-exp" type="date" {...register('licenceExpiry')} />
                </Field>
              </div>
            </fieldset>
          )}
        </SectionCard>

        <SectionCard icon={Mail} title="Contact details" tone="green" dense>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Phone" htmlFor="e-phone" error={errors.phone?.message}>
              <Lead icon={Phone}>
                <Input
                  id="e-phone"
                  type="tel"
                  placeholder="Enter phone number"
                  className={leadIcon}
                  {...register('phone')}
                />
              </Lead>
            </Field>
            <Field label="Email" htmlFor="e-email" error={errors.email?.message}>
              <Lead icon={Mail}>
                <Input
                  id="e-email"
                  type="email"
                  placeholder="Enter email address"
                  className={leadIcon}
                  {...register('email')}
                />
              </Lead>
            </Field>
          </div>
        </SectionCard>

        <SectionCard icon={ToggleLeft} title="Account status" tone="amber" dense>
          <Field label="Status" htmlFor="e-status">
            <Lead
              dot={
                status === 'ACTIVE'
                  ? 'bg-green-500'
                  : status === 'LEFT'
                    ? 'bg-red-500'
                    : 'bg-gray-400'
              }
            >
              <Select id="e-status" className={leadIcon} {...register('status')}>
                {EMPLOYEE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {EMPLOYEE_STATUS_LABELS[st]}
                  </option>
                ))}
              </Select>
            </Lead>
          </Field>
        </SectionCard>
      </form>
    </Modal>
  );
}

const NEW_DEPARTMENT = '__new__';

/** An icon (or coloured dot) inside the left edge of a field; give the control `!pl-10`. */
function Lead({
  icon: Icon,
  dot,
  children,
}: {
  icon?: typeof Phone;
  dot?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 z-10 flex items-center text-ink">
        {Icon ? (
          <Icon className="h-4 w-4" aria-hidden="true" />
        ) : (
          <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
        )}
      </span>
      {children}
    </div>
  );
}

type StaffTab = 'overview' | 'classes' | 'leave' | 'documents' | 'login';

export function EmployeeDetailPage() {
  const { id = '' } = useParams();
  const employee = useEmployee(id);
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(false);
  const [creatingLogin, setCreatingLogin] = useState(false);
  const [linking, setLinking] = useState(false);
  if (employee.isLoading) return <PageSpinner />;
  if (employee.isError || !employee.data) return <Alert>{errorMessages(employee.error)[0]}</Alert>;
  const e = employee.data;
  const manage = can(PERMISSIONS.EMPLOYEES_MANAGE);
  const seeLeave = can(PERMISSIONS.LEAVE_READ);
  const tabs = [
    ['overview', 'Overview', UserRound],
    ['classes', 'Classes', BookOpen],
    ...(seeLeave ? [['leave', 'Leave', CalendarDays] as const] : []),
    ['documents', 'Documents', FileText],
    ['login', 'Login', Link2],
  ] as const;
  const requested = params.get('tab') as StaffTab | null;
  const tab: StaffTab = tabs.some(([k]) => k === requested) ? requested! : 'overview';
  const setTab = (t: StaffTab) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true });

  const classes = <ThisYearCard employee={e} />;
  const leave = seeLeave && <LeaveHistoryCard employeeId={e.id} />;
  const documents = (compact: boolean) => (
    <DocumentsPanel
      basePath={`/employees/${e.id}`}
      refreshKey="employee"
      documents={e.documents}
      types={EMPLOYEE_DOCUMENT_TYPES}
      canManage={manage}
      canDownload={manage}
      compact={compact}
    />
  );
  const login = (
    <LoginCard
      employee={e}
      onCreate={() => setCreatingLogin(true)}
      onLink={() => setLinking(true)}
    />
  );

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/admin/staff"
        className="mb-3 inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All staff
      </Link>

      {/* Header card */}
      <div className="relative mb-3 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-100/70 p-3.5 ring-1 ring-blue-100 sm:mb-4 sm:p-5">
        <span
          className="pointer-events-none absolute -bottom-12 right-6 h-40 w-40 rounded-full bg-blue-200/30 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-3 sm:gap-5">
          <InitialsAvatar
            name={e.fullName}
            className="h-16 w-16 text-xl shadow-md ring-4 ring-white sm:h-24 sm:w-24 sm:text-3xl"
          />
          <div className={`min-w-0 flex-1 ${manage ? 'pr-[5.5rem] sm:pr-32' : ''}`}>
            <h1 className="text-lg font-bold leading-tight text-brand-navy sm:text-2xl">
              {e.fullName}
            </h1>
            <p className="text-xs text-ink-muted sm:text-sm">
              {e.employeeCode} · {e.designation}
            </p>
            <div className="mt-1.5">
              <StaffStatusPill employee={e} />
            </div>
            {e.onLeave && <p className="mt-1 text-xs text-orange-700">{leaveText(e.onLeave)}</p>}
          </div>
        </div>
        {manage && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors hover:bg-gray-50 sm:right-5 sm:px-3 sm:py-2 sm:text-sm"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit details
          </button>
        )}
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Staff sections"
        className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-200/80 sm:mb-4"
      >
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex flex-1 shrink-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1 py-2 text-[11px] font-medium transition-colors min-[400px]:gap-1 min-[400px]:text-[11.5px] sm:gap-1.5 sm:px-3 sm:text-sm ${
              tab === key
                ? 'bg-brand-navy text-white shadow-sm'
                : 'text-ink hover:bg-brand-gold-light hover:text-brand-navy'
            }`}
          >
            <Icon
              className="h-3 w-3 shrink-0 min-[400px]:h-3.5 min-[400px]:w-3.5 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          <BasicInfoCard employee={e} />
          {classes}
          {leave && <div className="lg:col-span-2">{leave}</div>}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2">
            {documents(true)}
            {login}
          </div>
        </div>
      )}
      {tab === 'classes' && classes}
      {tab === 'leave' && leave}
      {tab === 'documents' && documents(false)}
      {tab === 'login' && login}

      {editing && <EmployeeFormModal employee={e} onClose={() => setEditing(false)} />}
      {creatingLogin && <CreateLoginModal employee={e} onClose={() => setCreatingLogin(false)} />}
      {linking && <LinkLoginModal employee={e} onClose={() => setLinking(false)} />}
    </div>
  );
}

/** How the staff member signs in: unlink, or create / link a login. */
function LoginCard({
  employee: e,
  onCreate,
  onLink,
}: {
  employee: EmployeeDetail;
  onCreate: () => void;
  onLink: () => void;
}) {
  const confirm = useConfirm();
  const { can } = useAuth();
  const link = useLinkEmployeeUser();
  const manage = can(PERMISSIONS.EMPLOYEES_MANAGE);
  return (
    <SectionCard icon={Link2} title="Login" tone="green" className="h-fit">
      {e.user ? (
        <>
          <p className="text-[13px] text-ink-muted sm:text-sm">Signs in with</p>
          <p className="break-all text-[13px] font-bold text-ink sm:text-sm">
            {e.user.email ?? e.user.phone}
          </p>
          <span
            className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold sm:text-xs ${
              e.user.status === 'ACTIVE'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {e.user.status.charAt(0) + e.user.status.slice(1).toLowerCase()}
          </span>
          {manage && can(PERMISSIONS.USERS_UPDATE) && (
            <div className="mt-2">
              <Button
                size="sm"
                variant="ghost"
                loading={link.isPending}
                className="-ml-2"
                onClick={async () => {
                  if (
                    await confirm({
                      title: `Unlink this login from ${e.fullName}?`,
                      message: `The login itself is not deleted.`,
                      confirmLabel: 'Unlink',
                      tone: 'danger',
                    })
                  )
                    void link.mutate({ id: e.id, userId: null });
                }}
              >
                <Unlink className="h-4 w-4" aria-hidden="true" /> Unlink login
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="text-[13px] text-ink-muted sm:text-sm">
            This staff member cannot sign in yet.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {manage && can(PERMISSIONS.USERS_CREATE) && (
              <Button size="sm" onClick={onCreate} disabled={!e.email && !e.phone}>
                Create login
              </Button>
            )}
            {manage && can(PERMISSIONS.USERS_UPDATE) && can(PERMISSIONS.USERS_READ) && (
              <Button size="sm" variant="secondary" onClick={onLink}>
                Link existing login
              </Button>
            )}
          </div>
          {!e.email && !e.phone && (
            <p className="mt-2 text-xs text-ink-muted">Add a phone or email first.</p>
          )}
        </>
      )}
    </SectionCard>
  );
}

function CreateLoginModal({
  employee,
  onClose,
}: {
  employee: EmployeeDetail;
  onClose: () => void;
}) {
  const roles = useRoles();
  const create = useCreateEmployeeLogin();
  const teacherRoleId = roles.data?.find((r) => r.code === 'TEACHER')?.id;
  const [roleIds, setRoleIds] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const selected = roleIds ?? (teacherRoleId ? [teacherRoleId] : []);
  if (password)
    return (
      <TemporaryPasswordModal
        open
        onClose={onClose}
        userName={employee.fullName}
        password={password}
      />
    );
  const submit = async () => {
    setError(null);
    try {
      const res = await create.mutateAsync({ id: employee.id, roleIds: selected });
      setPassword(res.temporaryPassword ?? '');
    } catch (e) {
      setError(errorMessages(e).map((m) => m.replace(/^\w+: /, ''))[0]);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Create login for ${employee.fullName}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={create.isPending} disabled={!selected.length}>
            Create login
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <p className="text-sm text-ink">
          They will sign in with <strong>{employee.email ?? employee.phone}</strong> and a one-time
          temporary password.
        </p>
        <Field label="Roles">
          <RoleCheckboxes roles={roles.data ?? []} value={selected} onChange={setRoleIds} />
        </Field>
      </div>
    </Modal>
  );
}

/** Connects a login that already exists (e.g. created under Users) to this staff record. */
function LinkLoginModal({ employee, onClose }: { employee: EmployeeDetail; onClose: () => void }) {
  const [search, setSearch] = useState(employee.email ?? employee.phone ?? '');
  const users = useUsers({ search: useDebouncedValue(search), pageSize: 10 });
  const link = useLinkEmployeeUser();
  const [error, setError] = useState<string | null>(null);
  const choose = async (userId: string) => {
    setError(null);
    try {
      await link.mutateAsync({ id: employee.id, userId });
      onClose();
    } catch (err) {
      setError(errorMessages(err).map((m) => m.replace(/^\w+: /, ''))[0]);
    }
  };
  return (
    <Modal open onClose={onClose} title={`Link a login to ${employee.fullName}`}>
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Find login" htmlFor="ll-search">
          <Input
            id="ll-search"
            type="search"
            value={search}
            onChange={(ev) => setSearch(ev.target.value)}
            placeholder="Name, email or phone"
          />
        </Field>
        {users.isLoading ? (
          <PageSpinner />
        ) : !users.data?.items.length ? (
          <p className="text-sm text-ink-muted">No matching logins.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {users.data.items.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0 text-sm">
                  <p className="truncate font-medium text-ink">{u.fullName}</p>
                  <p className="truncate text-ink-muted">
                    {u.email ?? u.phone} · {u.roles.map((r) => r.name).join(', ') || 'no roles'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => choose(u.id)}
                  loading={link.isPending && link.variables?.userId === u.id}
                  aria-label={`Link ${u.fullName}`}
                >
                  Link
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
