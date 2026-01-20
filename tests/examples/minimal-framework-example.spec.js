const { test, expect } = require('../../src/fixtures/custom-fixtures-clean');

/**
 * Minimal framework example - using only core features
 * This test will work even with all optional features disabled
 */
test.describe('Minimal Framework Example', () => {
    test('Core features only @minimal', async ({ 
        page,
        navigateTo,
        dataFactory,
        enhancedApi,
        logger
    }) => {
        // 1. Use test data factory (core feature)
        const testUser = dataFactory.user.build({
            firstName: 'Test',
            lastName: 'User'
        });
        
        logger.info('Generated test user:', testUser.email);
        
        // 2. Navigate using base navigation
        await navigateTo('/');
        
        // 3. Use page object pattern with BasePage
        const title = await page.title();
        expect(title).toBeTruthy();
        
        // 4. API testing with enhanced client
        if (enhancedApi) {
            try {
                const response = await enhancedApi.get('/api/status', {
                    retryOptions: { maxAttempts: 2 }
                });
                
                logger.info('API Status:', response.status);
            } catch (error) {
                logger.warn('API call failed:', error.message);
            }
        }
        
        // 5. Basic assertions
        await expect(page).toHaveURL(/.*api-explorer/);
    });
    
    test('Optional features gracefully handle being disabled @optional', async ({ 
        page,
        navigateTo,
        visualTesting,
        accessibility,
        performance,
        networkMock
    }) => {
        await navigateTo('/');
        
        // These will be null if features are disabled
        if (visualTesting) {
            console.log('Visual testing is enabled');
            await visualTesting.compareScreenshot('homepage');
        } else {
            console.log('Visual testing is disabled - skipping');
        }
        
        if (accessibility) {
            console.log('Accessibility testing is enabled');
            const results = await accessibility.checkPage();
            expect(results.violations).toBe(0);
        } else {
            console.log('Accessibility testing is disabled - skipping');
        }
        
        if (performance) {
            console.log('Performance monitoring is enabled');
            const metrics = await performance.collectMetrics();
            console.log('LCP:', metrics.webVitals.LCP);
        } else {
            console.log('Performance monitoring is disabled - skipping');
        }
        
        if (networkMock) {
            console.log('Network mocking is enabled');
            await networkMock.mock('**/api/test', { status: 200, body: { test: true } });
        } else {
            console.log('Network mocking is disabled - skipping');
        }
        
        // Test continues to work regardless of optional features
        expect(page).toBeTruthy();
    });
});