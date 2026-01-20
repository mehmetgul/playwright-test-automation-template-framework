const { test, expect } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test('Minimal Allure Test', async ({ page }) => {
    // Just test basic navigation
    await page.goto('/');
    
    // Simple assertion
    const title = await page.title();
    console.log('Page title:', title);
    
    // Basic expect
    await expect(page).toHaveURL(/api-explorer/);
});