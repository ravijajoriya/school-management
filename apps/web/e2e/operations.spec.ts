import { expect, request, test, type Page } from '@playwright/test';
import { ACCOUNTS, resetDatabase } from './db.ts';
import { API_PORT } from './env.ts';
import { confirmDialog, navTo } from './nav.ts';

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const addDays = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

async function signIn(page: Page, identifier: string, password: string, landing: RegExp) {
  await page.goto('/login');
  await page.getByLabel('Email or phone number').fill(identifier);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(landing);
}

/** Through the API: current year; Class 5 – A with the E2E teacher as class teacher; two students. */
async function seed() {
  const api = await request.newContext({ baseURL: `http://localhost:${API_PORT}/api/v1/` });
  const { accessToken } = await (
    await api.post('auth/login', {
      data: { identifier: ACCOUNTS.admin.email, password: ACCOUNTS.admin.password },
    })
  ).json();
  const headers = { Authorization: `Bearer ${accessToken}` };
  const call = async (method: 'post' | 'put' | 'patch', url: string, data: object) => {
    const res = await api[method](url, { headers, data });
    expect(res.ok(), `${url}: ${await res.text()}`).toBe(true);
    return res.json();
  };
  const t = today();
  const y = Number(t.slice(0, 4));
  const year = await call('post', 'academic-years', {
    name: `${y}-${y + 1}`,
    startDate: addDays(t, -90),
    endDate: addDays(t, 200),
  });
  await call('post', `academic-years/${year.id}/activate`, {});
  const users = await (
    await api.get(`users?search=${encodeURIComponent(ACCOUNTS.teacher.email)}`, { headers })
  ).json();
  const emp = await call('post', 'employees', {
    firstName: 'Anil',
    lastName: 'Meena',
    designation: 'TGT',
    joiningDate: '2015-07-01',
  });
  await call('patch', `employees/${emp.id}/user`, { userId: users.items[0].id });
  const classes = (await (await api.get('public/classes')).json()) as {
    id: string;
    name: string;
  }[];
  const section = await call('post', 'sections', {
    academicYearId: year.id,
    classId: classes.find((c) => c.name === 'Class 5')!.id,
    name: 'A',
    classTeacherId: emp.id,
  });
  for (const [firstName, gender] of [
    ['Aarav', 'MALE'],
    ['Bhavya', 'FEMALE'],
  ]) {
    await call('post', 'students', {
      firstName,
      lastName: 'Sharma',
      gender,
      dateOfBirth: '2016-05-14',
      guardians: [
        { fullName: 'Ramesh Sharma', relationship: 'FATHER', phone: '9829012345', isPrimary: true },
      ],
      enrolment: { academicYearId: year.id, sectionId: section.id, enrolmentDate: addDays(t, -60) },
    });
  }
  await api.dispose();
}

/** A driver (with licence) and a conductor for the transport test. */
async function seedCrew() {
  const api = await request.newContext({ baseURL: `http://localhost:${API_PORT}/api/v1/` });
  const { accessToken } = await (
    await api.post('auth/login', {
      data: { identifier: ACCOUNTS.admin.email, password: ACCOUNTS.admin.password },
    })
  ).json();
  const headers = { Authorization: `Bearer ${accessToken}` };
  for (const data of [
    {
      firstName: 'Bhanwar',
      lastName: 'Singh',
      designation: 'Driver',
      licenceNumber: 'RJ14 20110034567',
      licenceExpiry: addDays(today(), 900),
    },
    { firstName: 'Gopal', lastName: 'Saini', designation: 'Conductor' },
  ]) {
    const res = await api.post('employees', {
      headers,
      data: { ...data, joiningDate: '2018-04-01' },
    });
    expect(res.ok(), await res.text()).toBe(true);
  }
  await api.dispose();
}

async function pickStudent(page: Page, label: RegExp, name: string) {
  await page.getByLabel(label).fill(name.split(' ')[0]);
  await page.getByRole('button', { name: new RegExp(name) }).click();
}

test.describe('School operations', () => {
  test.beforeEach(async ({ page }) => {
    resetDatabase();
    await seed();
    page.on('dialog', (d) => void d.accept());
  });

  test('the office runs transport, complaints and certificates', async ({ page }) => {
    test.setTimeout(90_000);
    await seedCrew();
    await signIn(page, ACCOUNTS.admin.email, ACCOUNTS.admin.password, /\/admin$/);

    // Transport: a van with its driver and conductor, a route with a stop, and a student on it.
    await navTo(page, 'Transport');
    await expect(page).toHaveURL(/\/admin\/transport$/);
    const tabs = page.getByRole('navigation', { name: 'Transport' });
    await expect(tabs.getByRole('link', { name: 'Routes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await tabs.getByRole('link', { name: 'Vehicles' }).click();
    await expect(page).toHaveURL(/\/vehicles$/);
    await expect(tabs.getByRole('link', { name: 'Vehicles' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.getByRole('button', { name: 'New vehicle' }).click();
    await page.getByLabel(/Registration number/).fill('rj 14 pa 1234');
    await page.getByLabel('Seats').fill('12');
    await page.getByRole('button', { name: 'Save vehicle' }).click();
    await expect(page.getByText('Choose the driver')).toBeVisible();
    await page.getByLabel(/^Driver/).selectOption({ label: 'Bhanwar Singh' });
    await page.getByLabel(/^Conductor/).selectOption({ label: 'Gopal Saini' });
    await page.getByRole('button', { name: 'Save vehicle' }).click();
    await expect(page.getByRole('link', { name: 'RJ 14 PA 1234' })).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'Vehicles' }).getByRole('listitem').first(),
    ).toContainText('Bhanwar Singh');

    // Service history: one service with a part; the crew is ticked as having gone along.
    await page.getByRole('link', { name: 'RJ 14 PA 1234' }).click();
    await expect(page.getByRole('heading', { name: 'RJ 14 PA 1234' })).toBeVisible();
    await page.getByRole('button', { name: 'Add service record' }).click();
    const svc = page.getByRole('dialog');
    await svc.getByLabel(/Odometer/).fill('21900');
    await svc.getByLabel(/Next service at/).fill('26900');
    await svc.getByLabel(/Garage/).fill('Jaipur Auto Care');
    await svc.getByLabel(/Labour cost/).fill('900');
    await svc.getByRole('button', { name: 'Add part' }).click();
    await svc.getByLabel('Part 1', { exact: true }).fill('Battery (65 Ah)');
    await svc.getByLabel('Cost of part 1').fill('5600');
    await expect(svc.getByLabel('Bhanwar Singh · Driver')).toBeChecked();
    await expect(svc.getByText('₹6,500')).toBeVisible();
    await svc.getByRole('button', { name: 'Save record' }).click();
    await page.getByRole('button', { name: /^Service of .*₹6,500/ }).click();
    await expect(page.getByText('Battery (65 Ah)')).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Service', exact: true }).getByText('At 26,900 km', {
        exact: true,
      }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Vehicles' }).first().click();

    await page
      .getByRole('navigation', { name: 'Transport' })
      .getByRole('link', { name: 'Routes' })
      .click();
    await expect(page).toHaveURL(/\/admin\/transport$/);
    await page.getByRole('button', { name: 'New route' }).click();
    await page.getByLabel(/Route name/).fill('Route 1 – Vaishali Nagar');
    await page.getByLabel('Vehicle').selectOption({ label: 'RJ 14 PA 1234 (12 seats)' });
    await page.getByRole('button', { name: 'Add stop' }).click();
    await page.getByLabel('Stop 1', { exact: true }).fill('Gandhi Path');
    await page.getByLabel('Pick-up').fill('07:05');
    await expect(page.getByText('Driver Bhanwar Singh · Conductor Gopal Saini')).toBeVisible();
    await page.getByRole('button', { name: 'Save route' }).click();
    await expect(page.getByRole('heading', { name: 'Route 1 – Vaishali Nagar' })).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Transport' })
      .getByRole('link', { name: 'Students' })
      .click();
    await expect(page).toHaveURL(/\/transport\/students$/);
    await page.getByRole('button', { name: 'Assign student' }).click();
    await pickStudent(page, /^Student/, 'Aarav Sharma');
    const assign = page.getByRole('dialog');
    await assign.getByLabel(/^Route/).selectOption({ label: 'Route 1 – Vaishali Nagar (0/12)' });
    await assign.getByLabel('Stop').selectOption({ label: 'Gandhi Path' });
    await page.getByRole('button', { name: 'Assign', exact: true }).click();
    await expect(
      page.getByRole('list', { name: 'Students on transport' }).getByRole('listitem'),
    ).toContainText('Aarav Sharma');

    await page
      .getByRole('navigation', { name: 'Transport' })
      .getByRole('link', { name: 'Routes' })
      .click();
    await page.getByRole('link', { name: 'Route sheet' }).click();
    await expect(page.getByRole('cell', { name: /Aarav Sharma/ })).toBeVisible();
    await expect(page.getByRole('cell', { name: '9829012345' })).toBeVisible();

    // Complaints: log one, then resolve it with notes.
    await navTo(page, 'Complaints');
    await expect(page).toHaveURL(/\/admin\/complaints$/);
    await page.getByRole('button', { name: 'Log complaint' }).click();
    await page.getByLabel('Category').first().selectOption('TRANSPORT');
    await page.getByLabel(/Subject/).fill('Bus late every morning');
    await page.getByLabel(/Details/).fill('The route 1 bus is 20 minutes late.');
    await page.getByRole('button', { name: 'Log complaint' }).last().click();
    await expect(page.getByRole('heading', { name: 'Bus late every morning' })).toBeVisible();
    await expect(page.getByText(/CMP-\d{4}-00001/)).toBeVisible();
    await page.getByLabel('Status').selectOption('RESOLVED');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Write how the complaint was resolved')).toBeVisible();
    await page.getByLabel('Resolution notes').fill('Driver briefed; timing fixed.');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await expect(page.getByText(/status resolved/)).toBeVisible();

    // Certificates: a bonafide certificate with a number and frozen wording.
    await navTo(page, 'Certificates');
    await expect(page).toHaveURL(/\/admin\/certificates$/);
    await page.getByLabel(/^Certificate/).selectOption({ label: 'Bonafide Certificate' });
    await pickStudent(page, /^Student/, 'Bhavya Sharma');
    await page.getByLabel(/Purpose/).fill('passport application');
    await page.getByRole('button', { name: 'Issue certificate' }).click();
    await expect(page).toHaveURL(/\/admin\/certificates\/[0-9a-f-]+$/);
    await expect(page.getByText(/BONAFIDE\/\d{4}\/0001/)).toBeVisible();
    await expect(page.getByText(/Bhavya Sharma, daughter of Ramesh Sharma/)).toBeVisible();
  });

  test('payroll is prepared and approved, and the teacher sees the payslip and books a parent meeting', async ({
    page,
    browser,
  }) => {
    test.setTimeout(60_000);
    await signIn(page, ACCOUNTS.admin.email, ACCOUNTS.admin.password, /\/admin$/);
    await navTo(page, 'Payroll');
    await expect(page).toHaveURL(/\/admin\/payroll$/);
    await page.getByRole('button', { name: 'Prepare payroll' }).click();
    await expect(page).toHaveURL(/\/admin\/payroll\/[0-9a-f-]+$/);
    const anil = page
      .getByRole('list', { name: 'Staff pay' })
      .getByRole('listitem')
      .filter({ hasText: 'Anil Meena' });
    await anil.getByRole('button', { name: 'Show details for Anil Meena' }).click();
    await anil.getByRole('button', { name: 'Edit Anil Meena' }).click();
    await page.getByLabel('Basic pay').fill('30000');
    await page.getByLabel('House rent allowance (HRA)').fill('4500');
    await page.getByLabel('Provident fund (PF)').fill('1800');
    await expect(page.getByText(/Net pay:\s*₹32,700$/)).toBeVisible();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(anil).toContainText('₹32,700');
    await page.getByRole('button', { name: 'Approve' }).click();
    await confirmDialog(page, 'Approve');
    await expect(
      page.getByText('Payroll approved. Staff can now see their payslips.'),
    ).toBeVisible();
    await expect(anil.getByRole('button', { name: 'Edit Anil Meena' })).toHaveCount(0);

    const teacher = await browser.newPage();
    await signIn(teacher, ACCOUNTS.teacher.email, ACCOUNTS.teacher.password, /\/teacher$/);
    await navTo(teacher, 'My payslips');
    await expect(teacher).toHaveURL(/\/teacher\/payslips$/);
    await teacher.getByRole('link', { name: 'View', exact: true }).click();
    await expect(teacher.getByText(/Net pay:\s*₹32,700$/)).toBeVisible();
    await expect(teacher.getByText('Rupees Thirty Two Thousand Seven Hundred Only')).toBeVisible();

    await navTo(teacher, 'Parent meetings');
    await expect(teacher).toHaveURL(/\/teacher\/meetings$/);
    await teacher.getByRole('button', { name: 'Schedule meeting' }).click();
    await teacher.getByLabel(/^Student/).selectOption({ label: 'Aarav Sharma' });
    await teacher.getByLabel('Meeting date').fill(addDays(today(), 3));
    await teacher.getByLabel('Meeting time').fill('10:30');
    await teacher.getByLabel('Purpose').fill('Maths progress');
    await teacher.getByRole('dialog').getByRole('button', { name: 'Schedule meeting' }).click();
    const meeting = teacher
      .getByRole('list', { name: 'Meetings' })
      .getByRole('listitem')
      .filter({ hasText: 'Aarav Sharma' });
    await expect(meeting).toContainText('Scheduled');
    await meeting.getByRole('button', { name: /^Update meeting/ }).click();
    await teacher.getByLabel(/What was discussed/).fill('Agreed on extra practice.');
    await teacher.getByRole('button', { name: 'Mark as held' }).click();
    await expect(meeting).toContainText('Completed');
    await teacher.getByRole('button', { name: 'Completed', exact: true }).click();
    await expect(meeting).toContainText('Agreed on extra practice.');
  });
});
