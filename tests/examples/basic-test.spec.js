const { test, expect } = require('@playwright/test');

test('Basic test without custom fixtures', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/API Explorer/);
    console.log('Basic test passed!');
});