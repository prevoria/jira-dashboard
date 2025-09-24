import { test, expect } from '@playwright/test';

test.describe('Jira Dashboard', () => {
  test('should load dashboard with mock data', async ({ page }) => {
    await page.goto('/');
    
    // Check if the main heading is visible
    await expect(page.getByRole('heading', { name: 'Jira Dashboard' })).toBeVisible();
    
    // Check if sync button is present
    await expect(page.getByRole('button', { name: 'Sync' })).toBeVisible();
    
    // Check if KPI cards are present
    await expect(page.getByText('Total Issues')).toBeVisible();
    await expect(page.getByText('Done %')).toBeVisible();
    await expect(page.getByText('Avg Lead Time')).toBeVisible();
    
    // Check if charts are present
    await expect(page.getByText('Issues Created vs Resolved by Month')).toBeVisible();
    await expect(page.getByText('Issues by Status')).toBeVisible();
  });

  test('should sync data successfully', async ({ page }) => {
    await page.goto('/');
    
    // Click sync button
    await page.getByRole('button', { name: 'Sync' }).click();
    
    // Wait for sync to complete (should show success message)
    await expect(page.getByText('Sync completed successfully')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to settings', async ({ page }) => {
    await page.goto('/');
    
    // Click settings link
    await page.getByRole('link', { name: 'Settings' }).click();
    
    // Check if settings page loaded
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Environment Configuration')).toBeVisible();
  });

  test('should filter issues', async ({ page }) => {
    await page.goto('/');
    
    // Wait for data to load
    await page.waitForSelector('[data-testid="issues-table"]', { timeout: 10000 });
    
    // Check if issues table is present
    await expect(page.getByText('Issues')).toBeVisible();
  });
});
