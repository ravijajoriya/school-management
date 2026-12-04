/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { ACCOUNTS, resetDatabase } from './db.ts';
import { navTo } from './nav.ts';

/** iPhone 16: 393 × 852 CSS pixels, touch screen. */
test.use({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });

async function signIn(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email or phone number').fill(ACCOUNTS.admin.email);
  await page.getByLabel('Password').fill(ACCOUNTS.admin.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const noSidewaysScroll = async (page: Page) =>
  expect(
    await page
      .locator('main')
      .evaluate((m) => m.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(0);

test.describe('Admin panel on a phone (iPhone 16)', () => {
  test.beforeEach(() => resetDatabase());

  test('menu drawer, card lists, bottom-sheet dialogs and 16px fields', async ({ page }) => {
    await signIn(page);
    const nav = page.getByRole('navigation', { name: /Portal navigation$/ });
    const menu = page.getByRole('button', { name: 'Open menu' });

    // The sidebar is off screen until the menu button opens it.
    await expect(nav).not.toBeInViewport();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeInViewport();
    // Escape closes it again.
    await page.keyboard.press('Escape');
    await expect(nav).not.toBeInViewport();
    await noSidewaysScroll(page);

    // Navigating from the drawer closes it.
    await navTo(page, 'Users');
    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();

    // Users are cards on a phone: name, status, contact and roles, with the actions menu.
    const users = page.getByRole('list', { name: 'Users' });
    const admin = users.getByRole('listitem').filter({ hasText: ACCOUNTS.admin.email });
    await expect(admin).toBeVisible();
    await expect(admin.getByRole('heading', { name: ACCOUNTS.admin.fullName })).toBeVisible();
    await expect(admin).toContainText('Active');
    await expect(page.locator('main table').first()).toBeHidden();
    await noSidewaysScroll(page);

    // Audit entries are cards too, with a read-only details sheet and filters applied on demand.
    await navTo(page, 'Audit Logs');
    await expect(page).toHaveURL(/\/admin\/audit-logs$/);
    const entries = page.getByRole('list', { name: 'Audit entries' });
    const first = entries.getByRole('listitem').first();
    await expect(first).toContainText(ACCOUNTS.admin.fullName);
    await expect(page.locator('main table').first()).toBeHidden();
    await noSidewaysScroll(page);
    await first.getByRole('button', { name: 'Details' }).click();
    const details = page.getByRole('dialog', { name: 'Audit entry' });
    await expect(details).toContainText('Read-only');
    await details.getByRole('button', { name: 'Close' }).last().click();
    await expect(details).toBeHidden();
    await page.getByLabel('Action').fill('login');
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await expect(entries.getByRole('listitem').first()).toContainText('Signed in');
    await noSidewaysScroll(page);

    await navTo(page, 'Users');
    await expect(page).toHaveURL(/\/admin\/users$/);

    // Dialogs open as bottom sheets that fit the screen; fields use 16px text (no iOS zoom).
    await page.getByRole('button', { name: 'Add user' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400); // slide-up animation
    const sheet = (await dialog.boundingBox())!;
    expect(Math.round(sheet.x)).toBe(0);
    expect(Math.round(sheet.width)).toBe(393);
    expect(Math.round(sheet.y + sheet.height)).toBe(852);
    const field = dialog.locator('input').first();
    expect(await field.evaluate((el) => getComputedStyle(el).fontSize)).toBe('16px');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // A few busy pages fit the width too.
    for (const label of ['Students', 'Fee Reports', 'Audit Logs']) {
      await navTo(page, label);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await noSidewaysScroll(page);
    }
  });
});
