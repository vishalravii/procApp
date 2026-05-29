import { expect, type Page } from '@playwright/test';

export const DEMO = {
  employee: { email: 'employee@company.com', password: 'emp123' },
  admin: { email: 'admin@company.com', password: 'admin123' },
} as const;

export async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
}

export async function loginAsEmployee(page: Page) {
  await login(page, DEMO.employee.email, DEMO.employee.password);
  await expect(page).toHaveURL(/\/employee\/requests/);
}

export async function loginAsAdmin(page: Page) {
  await login(page, DEMO.admin.email, DEMO.admin.password);
  await expect(page).toHaveURL(/\/admin\/requests/);
}

export async function createRequest(page: Page, title: string, amount: string) {
  await page.getByTestId('new-request-btn').click();
  await page.getByTestId('create-title').fill(title);
  await page.getByTestId('create-amount').fill(amount);
  await page.getByTestId('create-submit').click();
  await expect(page.getByTestId(`request-row-${title}`)).toBeVisible({ timeout: 15_000 });
}

export async function rejectWithReason(page: Page, requestId: string, reason: string) {
  await page.getByTestId(`reject-btn-${requestId}`).click();
  await expect(page.getByTestId('review-action-modal')).toBeVisible();
  await page.getByTestId('review-note-input').fill(reason);
  await page.getByTestId('review-modal-submit').click();
  await expect(page.getByTestId('review-action-modal')).toBeHidden({ timeout: 10_000 });
}
