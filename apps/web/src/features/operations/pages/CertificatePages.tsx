import {
  CERTIFICATE_PLACEHOLDERS,
  ID_CARD_AUDIENCES,
  PERMISSIONS,
  type CertificateTemplateItem,
  type IdCardPerson,
  type IdCardTemplateItem,
  type StudentListItem,
} from '@school/shared';
import {
  AlignLeft,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Droplet,
  ExternalLink,
  Eye,
  FileBadge,
  FilePen,
  FilePlus2,
  FileText,
  History,
  IdCard,
  Info,
  Layers,
  MapPin,
  Palette,
  Pencil,
  Phone,
  Plus,
  Printer,
  Settings,
  ShieldCheck,
  SquareUser,
  Type,
  Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  Alert,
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
  Textarea,
} from '@/components/ui';
import { usePrivateImage, useSectionOptions, useYearSelection } from '@/features/admin/people-api';
import { useAuth } from '@/features/auth/auth-context';
import { errorMessages } from '@/lib/api-client';
import { formatDate, formatDateTime, todayIso } from '@/lib/format';
import { OpsPageHeader, StudentFinder, Td, Th } from '../components/OpsParts';
import { FieldIcon } from '../components/VehicleParts';
import { tbodyClass, theadClass, useFormErrors } from '../ops-utils';
import {
  useCertificate,
  useCertificates,
  useCertificateTemplates,
  useCreateIdCardBatch,
  useIdCardBatch,
  useIdCardBatches,
  useIdCardTemplates,
  useIssueCertificate,
  useSaveCertificateTemplate,
  useSaveIdCardTemplate,
} from '../operations-api';
import { usePagination } from '@/lib/use-pagination';

// --- Certificates ----------------------------------------------------------------------------

export function CertificatesPage() {
  const { can } = useAuth();
  const templates = useCertificateTemplates();
  const issue = useIssueCertificate();
  const navigate = useNavigate();
  const errs = useFormErrors();
  const [student, setStudent] = useState<StudentListItem | null>(null);
  const [form, setForm] = useState({
    templateId: '',
    conduct: 'good',
    purpose: '',
    issuedOn: todayIso(),
  });
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const issued = useCertificates({ page, pageSize });
  const template = templates.data?.find((t) => t.id === form.templateId);
  const uses = (p: string) => template?.templateHtml.includes(`{{${p}}}`) ?? false;
  const submit = async () => {
    errs.reset();
    try {
      const c = await issue.mutateAsync({
        templateId: form.templateId,
        studentId: student?.id ?? '',
        conduct: uses('conduct') ? form.conduct : undefined,
        purpose: uses('purpose') ? form.purpose : undefined,
        issuedOn: form.issuedOn,
      });
      navigate(`/admin/certificates/${c.id}`);
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={FileBadge}
        title="Certificates"
        description="Issue Transfer, Bonafide and Character certificates. Each gets a number and its wording is frozen when issued."
        actions={
          can(PERMISSIONS.CERTIFICATES_TEMPLATES) && (
            <Link
              to="/admin/certificates/templates"
              className="inline-flex min-w-[13rem] items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-[15px] font-medium text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy sm:text-sm"
            >
              <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="flex-1">Edit templates</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )
        }
      />
      <Card className="mb-3 p-3.5 sm:mb-4 sm:p-5">
        <h2 className="mb-3 flex items-center gap-2.5 text-[17px] font-bold text-brand-navy">
          <FilePlus2 className="h-[22px] w-[22px] shrink-0 text-ink" aria-hidden="true" />
          Issue a certificate
        </h2>
        {errs.general && (
          <div className="mb-3">
            <Alert>{errs.general}</Alert>
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Certificate" htmlFor="ci-template" error={errs.fields.templateId} required>
            <Select
              id="ci-template"
              value={form.templateId}
              onChange={(e) => setForm({ ...form, templateId: e.target.value })}
            >
              <option value="">Choose…</option>
              {templates.data
                ?.filter((t) => t.isActive)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </Select>
          </Field>
          <StudentFinder
            id="ci-student"
            value={student}
            onChange={setStudent}
            error={errs.fields.studentId}
            includeLeft
            required
            placeholder="Name, admission no. or phone"
          />
          {uses('conduct') && (
            <Field label="Conduct" htmlFor="ci-conduct" error={errs.fields.conduct}>
              <Input
                id="ci-conduct"
                value={form.conduct}
                onChange={(e) => setForm({ ...form, conduct: e.target.value })}
              />
            </Field>
          )}
          {uses('purpose') && (
            <Field label="Purpose" htmlFor="ci-purpose" error={errs.fields.purpose} required>
              <Input
                id="ci-purpose"
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                placeholder="passport application"
              />
            </Field>
          )}
          <Field label="Date of issue" htmlFor="ci-date" error={errs.fields.issuedOn} required>
            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-ink"
                aria-hidden="true"
              />
              <Input
                id="ci-date"
                type="date"
                value={form.issuedOn}
                onChange={(e) => setForm({ ...form, issuedOn: e.target.value })}
                className="relative !pl-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
              />
            </div>
          </Field>
        </div>
        {template?.code === 'TC' && (
          <p className="mt-3 text-xs text-ink-muted">
            A TC needs the student's transfer or withdrawal recorded first, and no fees outstanding.
          </p>
        )}
        <Button
          onClick={submit}
          loading={issue.isPending}
          className="mt-4 w-full !py-2.5 sm:w-auto sm:!py-2"
        >
          <FilePlus2 className="h-5 w-5" aria-hidden="true" /> Issue certificate
        </Button>
      </Card>
      <Card>
        {issued.isLoading ? (
          <PageSpinner />
        ) : !issued.data?.items.length ? (
          <EmptyState icon={FileBadge} title="No certificates issued yet" />
        ) : (
          <>
            <div className="p-2.5 pb-0 sm:p-4 sm:pb-0">
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full text-sm" aria-label="Issued certificates">
                  <thead className={theadClass}>
                    <tr>
                      <Th>Number</Th>
                      <Th>Certificate</Th>
                      <Th>Student</Th>
                      <Th>Issued on</Th>
                      <Th />
                    </tr>
                  </thead>
                  <tbody className={tbodyClass}>
                    {issued.data.items.map((c) => (
                      <tr key={c.id}>
                        <Td className="font-mono text-[13px] text-ink">{c.certificateNumber}</Td>
                        <Td>
                          <CertificateTypePill code={c.template.code} name={c.template.name} />
                        </Td>
                        <Td>
                          <div className="font-semibold text-ink">{c.student.fullName}</div>
                          <div className="text-xs text-ink-muted">{c.student.admissionNumber}</div>
                        </Td>
                        <Td>
                          {formatDate(c.issuedOn)}
                          <div className="text-xs text-ink-muted">{c.issuedBy}</div>
                        </Td>
                        <Td right>
                          <Link
                            to={`/admin/certificates/${c.id}`}
                            aria-label={`View / print ${c.certificateNumber}`}
                            title="View / print"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-ink shadow-sm hover:border-brand-navy/40 hover:text-brand-navy"
                          >
                            <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                          </Link>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <Pagination
              className="mt-2.5 border-t border-gray-100 py-3.5 sm:mt-4"
              page={issued.data.page}
              totalPages={issued.data.totalPages}
              total={issued.data.total}
              onChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </Card>
    </div>
  );
}

const TYPE_PILL: Record<string, [string, string]> = {
  TC: ['Transfer', 'bg-blue-100 text-blue-800'],
  BONAFIDE: ['Bonafide', 'bg-violet-100 text-violet-800'],
  CHARACTER: ['Character', 'bg-green-100 text-green-800'],
};

/** The certificate kind as a coloured pill (Transfer, Bonafide, Character…). */
function CertificateTypePill({ code, name }: { code: string; name: string }) {
  const [label, tone] = TYPE_PILL[code.toUpperCase()] ?? [
    name.replace(/\s*certificate$/i, ''),
    'bg-gray-100 text-ink',
  ];
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ${tone}`}
    >
      {label}
    </span>
  );
}

export function CertificateViewPage() {
  const { id = '' } = useParams();
  const cert = useCertificate(id);
  if (cert.isLoading) return <PageSpinner />;
  if (!cert.data) return <Alert>{errorMessages(cert.error)[0]}</Alert>;
  const s = cert.data.snapshot;
  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link
          to="/admin/certificates"
          className="inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Certificates
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" /> Print
        </Button>
      </div>
      <Card className="border-4 border-double border-brand-navy p-10 print:shadow-none">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-brand-navy">{s.school.name}</h1>
          <p className="text-xs text-ink-muted">{s.school.address}</p>
          <p className="text-xs text-ink-muted">
            {[s.school.phone, s.school.email].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="mt-4 flex justify-between text-xs">
          <span>
            No. <strong className="font-mono">{s.certificateNumber}</strong>
          </span>
          <span>Date: {formatDate(s.issuedOn)}</span>
        </div>
        <h2 className="mt-6 text-center text-lg font-bold uppercase tracking-widest text-brand-navy underline">
          {s.title}
        </h2>
        {/* Plain text from the frozen snapshot: rendered as text, never as HTML. */}
        <div className="mt-6 space-y-4 text-justify leading-relaxed">
          {s.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-16 flex justify-between text-sm">
          <span>Prepared by: {s.issuedBy}</span>
          <span className="border-t border-gray-500 px-6 pt-1">Principal</span>
        </div>
      </Card>
    </div>
  );
}

export function CertificateTemplatesPage() {
  const templates = useCertificateTemplates();
  const [editing, setEditing] = useState<CertificateTemplateItem | 'new' | null>(null);
  return (
    <div className="max-w-4xl">
      <Link
        to="/admin/certificates"
        className="mb-3 inline-flex items-center gap-2 text-[15px] text-ink hover:text-brand-navy hover:underline sm:mb-4"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Certificates
      </Link>
      <OpsPageHeader
        icon={FileBadge}
        title="Certificate templates"
        description="The wording of each certificate. Changes apply to certificates issued from now on; issued ones never change."
        actions={
          <Button onClick={() => setEditing('new')} className="min-w-[10rem]">
            <Plus className="h-4 w-4" aria-hidden="true" /> New template
          </Button>
        }
      />
      {templates.isLoading ? (
        <PageSpinner />
      ) : !templates.data?.length ? (
        <Card>
          <EmptyState icon={FileBadge} title="No templates yet" />
        </Card>
      ) : (
        <ul className="space-y-3" aria-label="Certificate templates">
          {templates.data.map((t) => (
            <TemplateCard key={t.id} template={t} onEdit={() => setEditing(t)} />
          ))}
        </ul>
      )}
      {editing && (
        <TemplateModal
          template={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

const TEMPLATE_TILE: Record<string, string> = {
  BONAFIDE: 'bg-blue-50 text-blue-700',
  CHARACTER: 'bg-violet-50 text-violet-700',
  TC: 'bg-green-50 text-green-700',
};

/** One certificate template: code, name, how many were issued and when it was last edited. */
function TemplateCard({
  template: t,
  onEdit,
}: {
  template: CertificateTemplateItem;
  onEdit: () => void;
}) {
  return (
    <li className="relative rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 transition-colors hover:border-brand-navy/30 sm:p-4">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${TEMPLATE_TILE[t.code.toUpperCase()] ?? 'bg-sky-50 text-sky-700'}`}
        >
          <FileText className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-bold leading-snug text-brand-navy">
            {/* The whole card opens the editor. */}
            <button
              type="button"
              onClick={onEdit}
              className="text-left after:absolute after:inset-0 after:rounded-xl"
            >
              {t.code}
            </button>
            {!t.isActive && (
              <span className="ml-2 inline-block rounded-full bg-gray-100 px-2 py-0.5 align-middle text-[11px] font-medium text-ink-muted">
                Inactive
              </span>
            )}
          </h2>
          <p className="text-[14px] text-ink-muted">{t.name}</p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${t.name}`}
          className="relative z-[1] inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm transition-colors hover:border-brand-navy/40 hover:text-brand-navy"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
        </button>
        <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] sm:mt-2.5 sm:pl-[3.75rem]">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 font-medium text-blue-800">
          <Layers className="h-4 w-4" aria-hidden="true" /> Issued: {t.issued}
        </span>
        <span className="inline-flex items-center gap-1.5 border-l border-gray-200 pl-3 text-ink-muted">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
          Edited: {formatDateTime(t.updatedAt)}
          <span className="hidden sm:inline"> · {t.updatedBy}</span>
        </span>
      </div>
    </li>
  );
}

const FEATURED_PLACEHOLDERS = [
  'student_name',
  'admission_number',
  'date_of_birth',
  'class_name',
  'section_name',
  'academic_year',
];

function TemplateModal({
  template,
  onClose,
}: {
  template: CertificateTemplateItem | null;
  onClose: () => void;
}) {
  const save = useSaveCertificateTemplate();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    code: template?.code ?? '',
    name: template?.name ?? '',
    templateHtml: template?.templateHtml ?? '',
    isActive: template?.isActive ?? true,
  });
  const [helpOpen, setHelpOpen] = useState(true);
  const [allPlaceholders, setAllPlaceholders] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const wording = useRef<HTMLTextAreaElement>(null);
  /** Puts {{key}} into the wording where the cursor is (or at the end). */
  const insert = (key: string) => {
    const tag = `{{${key}}}`;
    const el = wording.current;
    const text = form.templateHtml;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setForm({ ...form, templateHtml: text.slice(0, start) + tag + text.slice(end) });
    setAdded(tag);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + tag.length, start + tag.length);
    });
  };
  const submit = async () => {
    errs.reset();
    try {
      await save.mutateAsync({ id: template?.id, ...form });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  const chip = (key: string) => (
    <button
      key={key}
      type="button"
      onClick={() => insert(key)}
      title={CERTIFICATE_PLACEHOLDERS[key]}
      aria-label={`Add {{${key}}} (${CERTIFICATE_PLACEHOLDERS[key]})`}
      className="rounded-full bg-blue-50 px-3 py-1 font-mono text-[12.5px] text-brand-navy transition-colors hover:bg-blue-100"
    >
      {`{{${key}}}`}
    </button>
  );
  return (
    <Modal
      open
      size="lg"
      icon={template ? FilePen : FilePlus2}
      tone="blue"
      onClose={onClose}
      title={template ? `Edit ${template.name}` : 'New certificate template'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={submit} loading={save.isPending} className="flex-1 sm:flex-none">
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <Field label="Code" htmlFor="ct-code" error={errs.fields.code} required>
            <Input
              id="ct-code"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. TC"
              autoCapitalize="characters"
            />
          </Field>
          <Field label="Title" htmlFor="ct-name" error={errs.fields.name} required>
            <Input
              id="ct-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Transfer Certificate"
            />
          </Field>
        </div>
        <Field label="Wording" htmlFor="ct-text" error={errs.fields.templateHtml}>
          <Textarea
            ref={wording}
            id="ct-text"
            rows={8}
            value={form.templateHtml}
            onChange={(e) => setForm({ ...form, templateHtml: e.target.value })}
            placeholder="Enter the certificate wording…"
            className="sm:!min-h-[16rem]"
          />
          <p className="flex items-start gap-1.5 text-[12.5px] text-ink-muted">
            <Info className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
            Plain text. Leave a blank line between paragraphs.
          </p>
        </Field>
        <section className="rounded-xl border border-gray-200 bg-white">
          <button
            type="button"
            onClick={() => setHelpOpen((o) => !o)}
            aria-expanded={helpOpen}
            aria-controls="ct-placeholders"
            className="flex w-full items-center gap-3 p-3 text-left sm:p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 font-mono text-[15px] font-bold text-violet-700">
              {'{ }'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-brand-navy">
                Placeholders you can use
              </span>
              <span className="block text-[12.5px] text-ink-muted">
                Tap one to add it to the wording.
              </span>
            </span>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-ink transition-transform ${helpOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {helpOpen && (
            <div id="ct-placeholders" className="border-t border-gray-100 p-3 sm:p-4">
              {allPlaceholders ? (
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {Object.entries(CERTIFICATE_PLACEHOLDERS).map(([k, v]) => (
                    <li key={k} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {chip(k)}
                      <span className="text-[12px] text-ink-muted">{v}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-wrap gap-2">{FEATURED_PLACEHOLDERS.map(chip)}</div>
              )}
              <button
                type="button"
                onClick={() => setAllPlaceholders((a) => !a)}
                aria-expanded={allPlaceholders}
                className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-blue-700 hover:underline"
              >
                {allPlaceholders
                  ? 'Show fewer'
                  : `View all ${Object.keys(CERTIFICATE_PLACEHOLDERS).length} placeholders`}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${allPlaceholders ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <p className="sr-only" role="status">
                {added ? `Added ${added} to the wording` : ''}
              </p>
            </div>
          )}
        </section>
        {template && (
          <Checkbox
            label="Active"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
        )}
      </div>
    </Modal>
  );
}

// --- ID cards --------------------------------------------------------------------------------

export function IdCardsPage() {
  const templates = useIdCardTemplates();
  const batches = useIdCardBatches();
  const create = useCreateIdCardBatch();
  const { yearId } = useYearSelection();
  const sections = useSectionOptions(yearId);
  const navigate = useNavigate();
  const errs = useFormErrors();
  const [templateId, setTemplateId] = useState('');
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<IdCardTemplateItem | 'new' | null>(null);
  const template = templates.data?.find((t) => t.id === templateId);
  const submit = async () => {
    errs.reset();
    try {
      const b = await create.mutateAsync({
        templateId,
        sectionIds: template?.audience === 'STUDENT' ? sectionIds : [],
      });
      navigate(`/admin/id-cards/${b.id}`);
    } catch (e) {
      errs.capture(e);
    }
  };
  return (
    <div className="max-w-5xl">
      <OpsPageHeader
        icon={IdCard}
        title="ID Cards"
        description="Print student ID cards by section, or staff ID cards for everyone."
      />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-[1fr_320px] md:items-start">
        <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm shadow-gray-200/50">
          <h2 className="flex items-center gap-2.5 bg-blue-50/70 px-3.5 py-3 text-[17px] font-bold text-brand-navy sm:px-5">
            <Printer className="h-[22px] w-[22px] shrink-0" aria-hidden="true" /> Print a batch
          </h2>
          <div className="p-3.5 sm:p-5">
            {errs.general && (
              <div className="mb-3">
                <Alert>{errs.general}</Alert>
              </div>
            )}
            <Field
              label="Card design"
              htmlFor="ic-template"
              error={errs.fields.templateId}
              required
            >
              <Select
                id="ic-template"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
              >
                <option value="">Choose…</option>
                {templates.data
                  ?.filter((t) => t.isActive)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.audience === 'STUDENT' ? 'students' : 'staff'})
                    </option>
                  ))}
              </Select>
            </Field>
            {template?.audience === 'STUDENT' && (
              <fieldset className="mt-4">
                <legend className="text-sm font-medium text-ink">Sections</legend>
                {errs.fields.sectionIds && (
                  <p className="text-sm text-red-700">{errs.fields.sectionIds}</p>
                )}
                <div className="mt-2 grid max-h-60 grid-cols-2 gap-1 overflow-auto sm:grid-cols-3">
                  {sections.options.map((s) => (
                    <Checkbox
                      key={s.id}
                      label={s.label}
                      checked={sectionIds.includes(s.id)}
                      onChange={(e) =>
                        setSectionIds((ids) =>
                          e.target.checked ? [...ids, s.id] : ids.filter((x) => x !== s.id),
                        )
                      }
                    />
                  ))}
                </div>
              </fieldset>
            )}
            {template?.audience === 'STAFF' && (
              <p className="mt-3 text-sm text-ink-muted">Cards for every active staff member.</p>
            )}
            <Button
              onClick={submit}
              loading={create.isPending}
              disabled={!templateId}
              className="mt-4 min-w-[12rem]"
            >
              <Printer className="h-[18px] w-[18px]" aria-hidden="true" /> Prepare cards
            </Button>
          </div>
        </section>
        <Card className="p-3.5 sm:p-5">
          <div className="mb-2.5 flex items-center gap-2.5">
            <Layers className="h-[22px] w-[22px] shrink-0 text-ink" aria-hidden="true" />
            <h2 className="flex-1 text-[17px] font-bold text-brand-navy">Card designs</h2>
            <Button variant="secondary" onClick={() => setEditing('new')} className="!px-3.5">
              <Plus className="h-4 w-4" aria-hidden="true" /> New
            </Button>
          </div>
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
            {templates.data?.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-2.5 py-2.5">
                <span
                  className="inline-block h-6 w-6 shrink-0 rounded-md ring-1 ring-black/5"
                  style={{ background: t.layout.color }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 text-[15px] text-ink">
                  {t.name}
                  {!t.isActive && <span className="text-xs text-ink-muted"> (inactive)</span>}
                </span>
                <button
                  type="button"
                  onClick={() => setEditing(t)}
                  aria-label={`Edit ${t.name}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-sm font-medium text-brand-navy transition-colors hover:bg-blue-50"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <section
        aria-labelledby="ic-history"
        className="mt-3 rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-sm shadow-gray-200/50 sm:mt-4 sm:p-5"
      >
        <h2
          id="ic-history"
          className="mb-3 flex items-center gap-2.5 text-[17px] font-bold text-brand-navy"
        >
          <History className="h-[22px] w-[22px] shrink-0 text-ink" aria-hidden="true" /> Print
          history
        </h2>
        {!batches.data?.length ? (
          <EmptyState icon={IdCard} title="No cards printed yet" />
        ) : (
          <ul className="space-y-2.5" aria-label="Printed batches">
            {batches.data.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-gray-200 p-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold text-brand-navy">
                    {formatDateTime(b.createdAt)}
                  </p>
                  <p className="text-[13px] text-ink-muted">{b.createdBy}</p>
                </div>
                <div className="flex w-full items-center gap-4 pl-[3.25rem] sm:w-auto sm:border-l sm:border-gray-200 sm:pl-4">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wide text-ink-muted">For</p>
                    <p className="text-[14px] text-ink">{b.label}</p>
                    <p className="hidden text-[12px] text-ink-muted sm:block">{b.template.name}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-ink-muted">Cards</p>
                    <p className="text-[14px] text-ink">{b.cardCount}</p>
                  </div>
                  <Link
                    to={`/admin/id-cards/${b.id}`}
                    aria-label={`Open ${b.template.name} for ${b.label}`}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  >
                    Open <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {editing && (
        <IdTemplateModal
          template={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function IdTemplateModal({
  template,
  onClose,
}: {
  template: IdCardTemplateItem | null;
  onClose: () => void;
}) {
  const save = useSaveIdCardTemplate();
  const errs = useFormErrors();
  const [form, setForm] = useState({
    name: template?.name ?? '',
    audience: template?.audience ?? 'STUDENT',
    isActive: template?.isActive ?? true,
    layout: template?.layout ?? {
      color: '#1e3a5f',
      showPhoto: true,
      showBloodGroup: true,
      showGuardianPhone: true,
      showAddress: false,
      footerText: 'If found, please return to the school office.',
      validity: '',
    },
  });
  const setLayout = (patch: Partial<typeof form.layout>) =>
    setForm({ ...form, layout: { ...form.layout, ...patch } });
  const submit = async () => {
    errs.reset();
    try {
      await save.mutateAsync({ id: template?.id, ...form });
      onClose();
    } catch (e) {
      errs.capture(e);
    }
  };
  const custom = !CARD_COLOURS.includes(form.layout.color.toLowerCase());
  const lead = (I: typeof IdCard) => <I className="h-5 w-5" aria-hidden="true" />;
  return (
    <Modal
      open
      icon={IdCard}
      tone="blue"
      onClose={onClose}
      title={template ? `Edit ${template.name}` : 'New ID card design'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1 sm:flex-none">
            Cancel
          </Button>
          <Button onClick={submit} loading={save.isPending} className="flex-1 sm:flex-none">
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errs.general && <Alert>{errs.general}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="it-name" error={errs.fields.name} required>
            <FieldIcon lead={lead(Type)}>
              <Input
                id="it-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Student ID card"
                className="!pl-10"
              />
            </FieldIcon>
          </Field>
          <Field label="For" htmlFor="it-aud">
            <FieldIcon lead={lead(Users)}>
              <Select
                id="it-aud"
                value={form.audience}
                onChange={(e) =>
                  setForm({ ...form, audience: e.target.value as 'STUDENT' | 'STAFF' })
                }
                className="!pl-10"
              >
                {ID_CARD_AUDIENCES.map((a) => (
                  <option key={a} value={a}>
                    {a === 'STUDENT' ? 'Students' : 'Staff'}
                  </option>
                ))}
              </Select>
            </FieldIcon>
          </Field>
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-medium text-ink">Colour</legend>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-surface p-2.5 sm:gap-2.5">
            {CARD_COLOURS.map((c) => {
              const on = form.layout.color.toLowerCase() === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setLayout({ color: c })}
                  aria-pressed={on}
                  aria-label={`Colour ${c}`}
                  className={`flex h-[34px] w-[34px] items-center justify-center rounded-lg transition-shadow sm:h-10 sm:w-10 ${on ? 'ring-2 ring-blue-500 ring-offset-2' : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-1'}`}
                  style={{ background: c }}
                >
                  {on && <Check className="h-5 w-5 text-white" aria-hidden="true" />}
                </button>
              );
            })}
            <label
              className={`relative ml-auto inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-2.5 text-[13px] font-medium text-ink shadow-sm sm:h-10 sm:gap-2 sm:px-3 sm:text-sm ${custom ? 'border-blue-500 ring-2 ring-blue-500/30' : 'border-gray-200 hover:border-brand-navy/40'}`}
            >
              {custom ? (
                <span
                  className="h-4 w-4 rounded ring-1 ring-black/10"
                  style={{ background: form.layout.color }}
                  aria-hidden="true"
                />
              ) : (
                <Palette className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
              Custom
              <input
                id="it-color"
                type="color"
                value={form.layout.color}
                onChange={(e) => setLayout({ color: e.target.value })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Custom colour"
              />
            </label>
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Valid until (printed)" htmlFor="it-valid">
            <FieldIcon lead={lead(CalendarDays)}>
              <Input
                id="it-valid"
                value={form.layout.validity}
                onChange={(e) => setLayout({ validity: e.target.value })}
                placeholder="March 2027"
                className="!pl-10"
              />
            </FieldIcon>
          </Field>
          <Field label="Footer text" htmlFor="it-footer">
            <FieldIcon lead={lead(AlignLeft)}>
              <Input
                id="it-footer"
                value={form.layout.footerText}
                onChange={(e) => setLayout({ footerText: e.target.value })}
                className="!pl-10"
              />
            </FieldIcon>
          </Field>
        </div>
        <section className="overflow-hidden rounded-xl border border-gray-200/80 bg-white">
          <h3 className="flex items-center gap-2.5 bg-blue-50/70 px-3.5 py-2.5 text-[15px] font-bold text-brand-navy">
            <Layers className="h-5 w-5 shrink-0" aria-hidden="true" /> Include on card
          </h3>
          <div className="grid grid-cols-2 gap-2 p-2.5 sm:p-3">
            <ToggleTile
              icon={SquareUser}
              label="Photo"
              checked={form.layout.showPhoto}
              onChange={(v) => setLayout({ showPhoto: v })}
            />
            <ToggleTile
              icon={Droplet}
              label="Blood group"
              checked={form.layout.showBloodGroup}
              onChange={(v) => setLayout({ showBloodGroup: v })}
            />
            <ToggleTile
              icon={Phone}
              label="Phone"
              checked={form.layout.showGuardianPhone}
              onChange={(v) => setLayout({ showGuardianPhone: v })}
            />
            <ToggleTile
              icon={MapPin}
              label="Address"
              checked={form.layout.showAddress}
              onChange={(v) => setLayout({ showAddress: v })}
            />
            {template && (
              <ToggleTile
                icon={ShieldCheck}
                label="Active"
                checked={form.isActive}
                onChange={(v) => setForm({ ...form, isActive: v })}
              />
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
}

const CARD_COLOURS = ['#1e3a5f', '#7a2e2e', '#2f7d32', '#6b2fb3', '#2c8c84', '#d9771e'];

/** A tick box drawn as a tile with an icon (tinted when ticked). */
function ToggleTile({
  icon: Icon,
  label,
  checked,
  onChange,
}: {
  icon: typeof IdCard;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      className={`flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-[14px] sm:gap-2 sm:text-[14.5px] font-medium text-ink transition-colors ${checked ? 'border-blue-100 bg-blue-50' : 'border-gray-200 bg-white hover:bg-surface'}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 rounded border-gray-300 accent-brand-navy"
      />
      <Icon className="h-5 w-5 shrink-0 text-brand-navy" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </label>
  );
}

function CardPhoto({ person, color }: { person: IdCardPerson; color: string }) {
  const url = usePrivateImage(person.photoPath);
  const initials = person.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return url ? (
    <img src={url} alt="" className="h-20 w-16 rounded object-cover" />
  ) : (
    <div
      className="flex h-20 w-16 items-center justify-center rounded text-lg font-bold text-white"
      style={{ background: color }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function IdCardBatchPage() {
  const { id = '' } = useParams();
  const batch = useIdCardBatch(id);
  if (batch.isLoading) return <PageSpinner />;
  if (!batch.data) return <Alert>{errorMessages(batch.error)[0]}</Alert>;
  const b = batch.data;
  const l = b.template.layout;
  const staff = b.template.audience === 'STAFF';
  return (
    <div>
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link
          to="/admin/id-cards"
          className="inline-flex items-center gap-1 text-sm text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> ID cards
        </Link>
        <span className="text-sm text-ink-muted">
          {b.people.length} cards · {b.label}
        </span>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" /> Print
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 print:gap-2">
        {b.people.map((p) => (
          <div
            key={p.id}
            className="w-[85.6mm] overflow-hidden rounded-lg border border-gray-300 bg-white text-[11px] break-inside-avoid"
            style={{ minHeight: '54mm' }}
          >
            <div className="px-3 py-1.5 text-center text-white" style={{ background: l.color }}>
              <div className="text-xs font-bold leading-tight">{b.school.name}</div>
              <div className="text-[9px] opacity-90">
                {staff ? 'STAFF IDENTITY CARD' : 'STUDENT IDENTITY CARD'}
              </div>
            </div>
            <div className="flex gap-3 p-3">
              {l.showPhoto && <CardPhoto person={p} color={l.color} />}
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm font-bold text-ink">{p.name}</div>
                <div>{p.line1}</div>
                {p.line2 && <div>{p.line2}</div>}
                <div className="font-mono">{p.code}</div>
                {l.showBloodGroup && p.bloodGroup && <div>Blood group: {p.bloodGroup}</div>}
                {l.showGuardianPhone && p.phone && (
                  <div>
                    {staff ? 'Phone' : 'Parent'}: {p.phone}
                  </div>
                )}
                {l.showAddress && p.address && <div className="truncate">{p.address}</div>}
                {l.validity && <div>Valid till: {l.validity}</div>}
              </div>
            </div>
            <div className="border-t border-gray-200 px-3 py-1 text-center text-[9px] text-ink-muted">
              {l.footerText}
              {b.school.phone && ` · ${b.school.phone}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
