import { expect, test } from '@playwright/test';
import { mockGitHub } from './github-mock';

test.describe('GitHub user search', () => {
  let seen: string[];

  test.beforeEach(async ({ page }) => {
    seen = await mockGitHub(page);
  });

  test('home page links to the search page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Find GitHub Users!' })).toBeVisible();
    await page.getByRole('button', { name: 'Go' }).click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByText('...No users found')).toBeVisible();
  });

  test('search, paginate next/previous and open a profile', async ({ page }) => {
    await page.goto('/search');
    const input = page.getByRole('textbox', { name: 'Search GitHub users' });
    const searchButton = page.getByRole('button', { name: 'Search' });

    await input.fill('oct');
    await expect(searchButton).toBeDisabled();
    await input.fill('octo');
    await expect(searchButton).toBeEnabled();
    await searchButton.click();

    await expect(page.getByText('Found totally 7 users')).toBeVisible();
    const names = page.locator('app-user-profile .name');
    await expect(names).toHaveText(['Name of octo-1', 'Name of octo-2', 'Name of octo-3']);
    await expect(page.locator('.mat-mdc-paginator-range-label')).toHaveText(/1 . 3 of 7/);

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(names).toHaveText(['Name of octo-4', 'Name of octo-5', 'Name of octo-6']);
    await expect(page.locator('.mat-mdc-paginator-range-label')).toHaveText(/4 . 6 of 7/);

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(names).toHaveText(['Name of octo-7']);
    await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();

    await page.getByRole('button', { name: 'Previous page' }).click();
    await expect(names).toHaveText(['Name of octo-4', 'Name of octo-5', 'Name of octo-6']);

    // profile details
    const profile = page.locator('app-user-profile').filter({ hasText: 'Name of octo-5' });
    await expect(profile.locator('.followers')).toHaveText('42');
    await expect(profile.locator('.repos')).toHaveText('12');
    await expect(profile.locator('.bio')).toHaveText('N/A');
    await expect(profile.getByRole('img', { name: 'octo-5 avatar' })).toBeVisible();

    // links out to github.com (mocked)
    await profile.getByRole('link').click();
    await expect(page).toHaveURL('https://github.com/octo-5');

    // page 2 was served from the cache the second time
    const page2 = seen.filter((u) => u.includes('/search/users') && u.endsWith('&page=2'));
    expect(page2).toHaveLength(1);
  });

  test('URL-encodes the search term', async ({ page }) => {
    await page.goto('/search');
    await page.getByRole('textbox', { name: 'Search GitHub users' }).fill('john doe&x');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByText('...No users found')).toBeVisible();
    await expect
      .poll(() => seen.find((u) => u.includes('/search/users')))
      .toContain('q=john%20doe%26x&per_page=3&page=1');
  });

  test('redirects to /rate-exceeded on a GitHub rate limit', async ({ page }) => {
    await page.goto('/search');
    await page.getByRole('textbox', { name: 'Search GitHub users' }).fill('ratelimited');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page).toHaveURL(/\/rate-exceeded$/);
    await expect(page.getByRole('img', { name: /rate limit exceeded/ })).toBeVisible();
  });

  test('unknown routes show the not-found page', async ({ page }) => {
    await page.goto('/this/does/not/exist');
    await expect(page.getByRole('img', { name: /page not found/ })).toBeVisible();
  });
});
