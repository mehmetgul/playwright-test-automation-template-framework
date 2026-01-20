const { test, expect, AllureEnhanced } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test.describe('Working Allure Test Suite', () => {
    test('Simple test with Allure reporting', async ({ page, allure }) => {
        // Set test metadata
        allure.setSeverity('normal');
        allure.setOwner('QA Team', 'qa@test.com');
        
        // Navigate and wait for page to load
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        
        // Wait a bit for any redirects
        await page.waitForTimeout(2000);
        
        // Get current URL and title
        const currentUrl = page.url();
        console.log('Current URL:', currentUrl);
        
        // Add some data to Allure
        allure.attachment('Current URL', currentUrl, 'text/plain');
        
        // Take a screenshot
        const screenshot = await page.screenshot();
        allure.attachment('Page Screenshot', screenshot, 'image/png');
        
        // Simple assertion - just check we're on some page
        expect(currentUrl).toBeTruthy();
        expect(currentUrl).toContain('http');
    });

    test('Test with performance metrics', async ({ page, allure, performance }) => {
        allure.setSeverity('normal');
        
        // Navigate to page
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2000);
        
        // Collect performance metrics if available
        if (performance) {
            console.log('Collecting performance metrics...');
            const metrics = await performance.collectMetrics();
            console.log('Metrics collected:', metrics ? 'Yes' : 'No');
        }
        
        // Basic assertion
        expect(page.url()).toBeTruthy();
    });
});