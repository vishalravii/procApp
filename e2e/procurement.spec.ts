import { test, expect } from '@playwright/test';
import {
  createRequest,
  loginAsAdmin,
  loginAsEmployee,
  rejectWithReason,
} from './helpers';

function adminRow(page: import('@playwright/test').Page, title: string) {
  return page.locator(`[data-request-title="${title}"]`);
}

async function getRequestIdFromAdminRow(
  page: import('@playwright/test').Page,
  title: string
): Promise<string> {
  const row = adminRow(page, title);
  await expect(row).toBeVisible({ timeout: 15_000 });
  const testId = await row.getAttribute('data-testid');
  expect(testId).toMatch(/^admin-request-row-/);
  return testId!.replace('admin-request-row-', '');
}

test.describe('備品購入申請 — E2E', () => {
  test('社員が申請を作成し、一覧に申請中で表示される', async ({ page }) => {
    const title = `E2E申請-${Date.now()}`;
    await loginAsEmployee(page);
    await createRequest(page, title, '12000');
    await expect(
      page.getByTestId(`request-row-${title}`).getByTestId('status-pending')
    ).toBeVisible();
  });

  test('管理者が承認すると社員の一覧が承認済みになる', async ({ page, browser }) => {
    const title = `E2E承認-${Date.now()}`;

    const employeeContext = await browser.newContext();
    const employeePage = await employeeContext.newPage();
    await loginAsEmployee(employeePage);
    await createRequest(employeePage, title, '8000');

    await loginAsAdmin(page);
    await page.getByTestId('filter-pending').click();
    const requestId = await getRequestIdFromAdminRow(page, title);

    await page.getByTestId(`approve-btn-${requestId}`).click();
    await page.getByTestId('review-note-input').fill('業務上必要のため承認');
    await page.getByTestId('review-modal-submit').click();
    await expect(page.getByTestId('review-action-modal')).toBeHidden();

    await employeePage.reload();
    await expect(
      employeePage.getByTestId(`request-row-${title}`).getByTestId('status-approved')
    ).toBeVisible({ timeout: 15_000 });

    await employeeContext.close();
  });

  test('管理者が却下理由を入力して却下し、社員が理由を確認できる', async ({
    page,
    browser,
  }) => {
    const title = `E2E却下-${Date.now()}`;
    const reason = '予算超過のため今期は見送り。来期に再申請をお願いします。';

    const employeeContext = await browser.newContext();
    const employeePage = await employeeContext.newPage();
    await loginAsEmployee(employeePage);
    await createRequest(employeePage, title, '5000');

    await loginAsAdmin(page);
    await page.getByTestId('filter-pending').click();
    const requestId = await getRequestIdFromAdminRow(page, title);
    await rejectWithReason(page, requestId, reason);

    await employeePage.reload();
    const employeeRow = employeePage.getByTestId(`request-row-${title}`);
    await expect(employeeRow.getByTestId('status-rejected')).toBeVisible({ timeout: 15_000 });
    await employeeRow.click();
    await expect(employeePage.getByTestId('review-note-display')).toContainText(reason);

    await employeeContext.close();
  });

  test('却下理由未入力では送信できない', async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByTestId('filter-pending').click();
    const firstReject = page.locator('[data-testid^="reject-btn-"]').first();
    await expect(firstReject).toBeVisible({ timeout: 10_000 });
    await firstReject.click();
    await expect(page.getByTestId('review-action-modal')).toBeVisible();
    await page.getByTestId('review-modal-submit').click();
    await expect(page.getByTestId('review-note-error')).toBeVisible();
    await expect(page.getByTestId('review-action-modal')).toBeVisible();
  });
});
