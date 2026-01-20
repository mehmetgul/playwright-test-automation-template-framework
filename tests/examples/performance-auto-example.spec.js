const { test, expect } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test.describe('Automatic Performance Metrics Collection', () => {
    test('@performance Simple test - metrics collected automatically', async ({ page, performance }) => {
        // Just navigate to the page
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        
        if (performance) {
            // Simply call collectMetrics() - it automatically adds to Allure!
            const metrics = await performance.collectMetrics();
            
            // Metrics are already in Allure report, but you can still use them
            console.log('Page loaded with LCP:', metrics.webVitals.LCP, 'ms');
            
            // Optional: Assert on metrics if needed
            expect(metrics.webVitals.LCP).toBeLessThan(4000);
        }
    });

    test('@performance Multiple checkpoints - automatic tracking', async ({ page, performance }) => {
        if (!performance) {
            test.skip('Performance monitoring is disabled');
        }
        
        // Navigate to homepage
        await page.goto('/');
        
        // Checkpoint 1: After initial load
        await performance.checkpoint('Initial Load');
        
        // Perform some actions
        await page.click('button.menu-toggle');
        await page.waitForTimeout(500);
        
        // Checkpoint 2: After menu interaction
        await performance.checkpoint('After Menu Toggle');
        
        // Search for something
        await page.fill('#search', 'test query');
        await page.click('#search-button');
        
        // Checkpoint 3: After search
        await performance.checkpoint('After Search');
        
        // All metrics are automatically in Allure report!
    });

    test('@performance Test with automatic final collection', async ({ page, performance }) => {
        // Even if you don't call collectMetrics(), 
        // the fixture automatically collects at the end!
        
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        
        // Do some testing...
        await page.click('a[href="/about"]');
        
        // Performance metrics will be automatically collected and added to Allure
        // when the test completes successfully!
    });

    test('@performance Only collect if you need the data', async ({ page, performance }) => {
        await page.goto('/');
        
        if (performance) {
            // Only call collectMetrics() if you need to use the data
            const metrics = await performance.collectMetrics();
            
            // Now you can make decisions based on metrics
            if (metrics.webVitals.LCP > 2500) {
                console.warn('Page is loading slowly, LCP:', metrics.webVitals.LCP);
                
                // Maybe skip some heavy operations
                test.skip('Skipping heavy operations due to slow initial load');
            }
            
            // Continue with test...
        }
    });
});

test.describe('Performance Monitoring Benefits', () => {
    test('Before: Manual approach (DON\'T DO THIS)', async ({ page, allure }) => {
        await page.goto('/');
        
        // ❌ BAD: Manual metrics (not real data!)
        allure.addPerformanceMetrics({
            FCP: 1200,  // Made up number
            LCP: 2500,  // Made up number
            CLS: 0.1,   // Made up number
            TBT: 300    // Made up number
        });
    });

    test('After: Automatic approach (DO THIS)', async ({ page, performance }) => {
        await page.goto('/');
        
        // ✅ GOOD: Just collect metrics - automatically added to Allure!
        if (performance) {
            await performance.collectMetrics();
            // That's it! Real metrics are now in your Allure report
        }
    });
});