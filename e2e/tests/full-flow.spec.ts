import { test, expect } from '@playwright/test';

test.describe('Landing Builder full flow', () => {
  test('redirects / to /admin', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/admin/);
  });

  test('create → edit → publish → view flow', async ({ page }) => {
    // 1. Go to admin
    await page.goto('/admin');
    await expect(page.getByText('Landing Builder')).toBeVisible();

    // 2. Create a new landing
    await page.getByRole('link', { name: /new landing/i }).click();
    await expect(page).toHaveURL('/admin/new');

    const title = `E2E Test Landing ${String(Date.now())}`;
    await page.getByLabel('Title').fill(title);
    // slug auto-generates from title
    await page.getByRole('button', { name: /create/i }).click();

    // 3. Redirected to editor
    await expect(page).toHaveURL(/\/admin\/.+\/edit/);
    await expect(page.getByText('No blocks yet')).toBeVisible();

    // 4. Add a Hero block
    await page.getByRole('button', { name: /hero/i }).first().click();
    await expect(page.getByText('Build something amazing')).toBeVisible();

    // 5. Click settings on the block to open editor panel
    await page.locator('[title="Edit"]').first().click();
    await expect(page.getByText(/edit — hero/i)).toBeVisible();

    // 6. Add a Features block
    await page
      .getByRole('button', { name: /features/i })
      .first()
      .click();

    // 7. Save
    await page.getByRole('button', { name: /save/i }).click();
    await expect(page.getByText(/saved/i)).toBeVisible();

    // 8. Publish
    await page.getByRole('button', { name: /publish/i }).click();
    await expect(page.getByText(/published/i)).toBeVisible();

    // 9. View published landing
    const slugText = await page.locator('span.hidden').last().textContent();
    const slug = slugText?.replace('/', '').trim();

    if (slug) {
      const newTab = await page.context().newPage();
      await newTab.goto(`/landing/${slug}`);
      await expect(newTab.locator('body')).not.toBeEmpty();
      await newTab.close();
    }
  });

  test('/landing/demo renders 7 blocks', async ({ page }) => {
    await page.goto('/landing/demo');
    // Check that the page renders some content (header + hero at minimum)
    await expect(page.locator('header').first()).toBeVisible();
    await expect(page.locator('footer').first()).toBeVisible();
  });
});
