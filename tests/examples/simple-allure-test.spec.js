const { test, expect } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test('Simple Allure Test', async ({ page, allure }) => {
    // Basic Allure features
    allure.setSeverity('normal');
    allure.setOwner('Test Team', 'test@company.com');
    
    // Navigate to page
    await page.goto('/');
    
    // Take screenshot
    const screenshot = await page.screenshot();
    
    // Add to Allure
    allure.attachment('Homepage Screenshot', screenshot, 'image/png');
    
    // Simple assertion
    await expect(page).toHaveTitle(/API Explorer/);
});