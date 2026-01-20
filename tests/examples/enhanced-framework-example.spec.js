const { test, expect } = require('../../src/fixtures/custom-fixtures-clean');

/**
 * Example test showcasing all enhanced framework capabilities
 */
test.describe('Enhanced Framework Example Tests', () => {
    test.describe.configure({ mode: 'parallel' });
    
    test('Complete example with all framework features @example @smoke', async ({ 
        page,
        navigateTo,
        dataFactory,
        visualTesting,
        accessibility,
        networkMock,
        performance,
        enhancedApi
    }) => {
        // 1. Generate test data
        const testUser = dataFactory.user.buildTestUser();
        const testProduct = dataFactory.product.buildOnSale();
        console.log('Generated test user:', testUser.email);
        
        // 2. Mock API responses
        await networkMock.mock('**/api/user/**', {
            status: 200,
            body: testUser
        });
        
        await networkMock.mock('**/api/products/**', {
            status: 200,
            body: { products: [testProduct] }
        });
        
        // 3. Simulate network conditions (optional)
        // await networkMock.simulate({ downloadThroughput: 1.5 * 1024 * 1024 / 8 }); // 1.5Mbps
        
        // 4. Navigate to page
        await navigateTo('/');
        
        // 5. Performance monitoring
        const metrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(metrics);
        
        expect(analysis.passed).toBe(true);
        console.log('Web Vitals:', metrics.webVitals);
        
        // 6. Visual regression testing
        const visualResult = await visualTesting.compareScreenshot('homepage', {
            fullPage: true,
            threshold: 0.1
        });
        
        expect(visualResult.matched).toBe(true);
        
        // 7. Accessibility testing
        const a11yResults = await accessibility.checkPage();
        expect(a11yResults.violations).toBe(0);
        
        // 8. Enhanced API testing with retry
        const apiResponse = await enhancedApi.get('/api/status', {
            retryOptions: { maxAttempts: 3 }
        });
        
        expect(apiResponse.status).toBe(200);
        
        // 9. Generate reports (optional)
        if (process.env.GENERATE_REPORTS) {
            await performance.generateReport('example-performance');
            await accessibility.generateReport([a11yResults], 'example-accessibility');
        }
    });
    
    test('Data factory examples @data', async ({ dataFactory }) => {
        // Generate multiple users
        const users = dataFactory.user.buildMany(5);
        expect(users).toHaveLength(5);
        
        // Generate admin user
        const admin = dataFactory.user.buildAdmin();
        expect(admin.role).toBe('admin');
        
        // Generate order with custom data
        const order = dataFactory.order.build({
            status: 'delivered',
            paymentStatus: 'paid'
        });
        expect(order.status).toBe('delivered');
        
        // Use faker directly
        const customData = dataFactory.custom(faker => ({
            companyName: faker.company.name(),
            catchPhrase: faker.company.catchPhrase()
        }));
        expect(customData.companyName).toBeTruthy();
    });
    
    test('Network mocking examples @network', async ({ page, networkMock }) => {
        // Mock with dynamic response
        await networkMock.mock('**/api/dynamic', async (request) => {
            const postData = request.postDataJSON();
            return {
                status: 200,
                body: {
                    echo: postData,
                    timestamp: Date.now()
                }
            };
        });
        
        // Intercept and modify requests
        await networkMock.intercept('**/api/**', async (request) => {
            return {
                headers: {
                    ...request.headers(),
                    'X-Test-Header': 'modified'
                }
            };
        });
        
        // Block resources
        await networkMock.block(['image', 'stylesheet', 'font']);
        
        // Record network traffic
        await networkMock.record('test-session', {
            patterns: ['**/api/**'],
            includeHeaders: true
        });
        
        await page.goto('https://example.com');
        
        const recordingPath = await networkMock.stopRecording('test-session');
        console.log('Recording saved:', recordingPath);
    });
    
    test('Visual regression with Percy @visual', async ({ page, visualTesting }) => {
        await page.goto('https://example.com');
        
        // Local visual regression
        const result = await visualTesting.compareScreenshot('example-page');
        
        // Percy snapshot (requires PERCY_TOKEN)
        await visualTesting.percySnapshot('Example Page', {
            widths: [375, 768, 1280],
            minHeight: 1024
        });
        
        // Compare specific element
        const element = page.locator('h1');
        const elementResult = await visualTesting.compareElement(element, 'page-title');
        
        expect(elementResult.matched).toBe(true);
    });
    
    test('Accessibility testing with custom rules @a11y', async ({ page, accessibility }) => {
        await page.goto('https://example.com');
        
        // Check entire page
        const pageResults = await accessibility.checkPage({
            runOnly: ['wcag2a', 'wcag2aa']
        });
        
        // Check specific element
        const formResults = await accessibility.checkElement('form', {
            runOnly: ['wcag2a']
        });
        
        // Get violations and assert
        const violations = await accessibility.getViolations();
        accessibility.assertNoViolations(violations, {
            allowedViolations: ['color-contrast'], // Allow specific violations
            allowedImpacts: ['minor'] // Allow minor impacts
        });
    });
    
    test('Performance monitoring with thresholds @performance', async ({ page, performance }) => {
        await page.goto('https://example.com');
        
        // Collect metrics
        const metrics = await performance.collectMetrics();
        
        // Analyze with custom thresholds
        const analysis = await performance.analyzePerformance(metrics);
        
        // Assert specific metrics
        expect(metrics.webVitals.FCP).toBeLessThan(1500); // First Contentful Paint < 1.5s
        expect(metrics.webVitals.LCP).toBeLessThan(2500); // Largest Contentful Paint < 2.5s
        expect(metrics.webVitals.CLS).toBeLessThan(0.1);  // Cumulative Layout Shift < 0.1
        
        // Run Lighthouse audit (optional)
        if (process.env.RUN_LIGHTHOUSE) {
            const lighthouse = await performance.runLighthouse();
            expect(lighthouse.scores.performance).toBeGreaterThan(90);
        }
    });
    
    test('Error handling and retry examples @error', async ({ enhancedApi }) => {
        // API will automatically retry on failure
        const response = await enhancedApi.get('/api/flaky-endpoint', {
            retryOptions: {
                maxAttempts: 3,
                initialDelay: 1000
            }
        });
        
        // Handle specific errors
        try {
            await enhancedApi.get('/api/not-found');
        } catch (error) {
            expect(error.name).toBe('ApiError');
            expect(error.statusCode).toBe(404);
        }
        
        // Batch requests with error handling
        const batchResults = await enhancedApi.batch([
            { method: 'GET', endpoint: '/api/users/1' },
            { method: 'GET', endpoint: '/api/users/2' },
            { method: 'GET', endpoint: '/api/users/3' }
        ], { 
            concurrency: 2,
            continueOnError: true 
        });
        
        console.log(`Successful: ${batchResults.results.filter(r => r.success).length}`);
        console.log(`Failed: ${batchResults.errors.length}`);
    });
});