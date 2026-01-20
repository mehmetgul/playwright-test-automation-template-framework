const { test, expect, AllureEnhanced } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

// Quick start guide for using Allure features
test.describe('Allure Quick Start Examples', () => {
    test('@smoke Basic test with Allure annotations', async ({ page, allure }) => {
        // 1. Set test metadata
        allure.setSeverity('critical');
        allure.setOwner('QA Team', 'qa@company.com');
        allure.addTags('login', 'authentication');
        
        // 2. Add test description
        allure.setDescription('This test verifies user login functionality with valid credentials');
        
        // 3. Add behavior hierarchy
        allure.addBehavior('Authentication', 'Login', 'Valid credentials');
        
        // 4. Steps with screenshots
        await allure.step('Navigate to login page', async () => {
            await page.goto('/login');
        }, {
            screenshot: await page.screenshot()
        });
        
        await allure.step('Enter credentials', async () => {
            await page.fill('#username', 'testuser');
            await page.fill('#password', 'password123');
        }, {
            parameters: {
                username: 'testuser',
                passwordLength: 11
            }
        });
        
        await allure.step('Submit login form', async () => {
            await page.click('#login-button');
            await page.waitForURL('/dashboard');
        });
        
        // 5. Add links to external systems
        allure.addLinks({
            issue: 'BUG-123',
            tms: 'TC-456'
        });
    });

    test('@api API test with request/response capture', async ({ api, allure }) => {
        allure.setSeverity('normal');
        allure.addBehavior('API', 'Users', 'Get user list');
        
        await allure.step('Fetch users from API', async () => {
            const request = {
                method: 'GET',
                url: '/api/users',
                headers: { 'Accept': 'application/json' }
            };
            
            const startTime = Date.now();
            const response = await api.get('/api/users');
            const duration = Date.now() - startTime;
            
            // Capture API details
            allure.addApiDetails(request, {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                body: await response.json(),
                duration
            });
            
            expect(response.status).toBe(200);
        });
    });

    test('@visual Visual test with comparison', async ({ page, allure }) => {
        allure.setSeverity('minor');
        allure.addBehavior('UI', 'Visual Testing', 'Homepage appearance');
        
        await page.goto('/');
        
        // Take screenshots for visual comparison
        const actual = await page.screenshot();
        
        // In real test, you would load expected from baseline
        // For demo, using same screenshot
        allure.addVisualComparison('Homepage', actual, actual, null);
    });

    test('Test with performance metrics', async ({ page, allure }) => {
        await page.goto('/');
        
        // Mock performance metrics (in real test, collect from page)
        const metrics = {
            FCP: 1200,  // First Contentful Paint
            LCP: 2500,  // Largest Contentful Paint
            CLS: 0.1,   // Cumulative Layout Shift
            TBT: 300    // Total Blocking Time
        };
        
        // Add performance data to report
        allure.addPerformanceMetrics(metrics);
        
        // Create custom widget
        allure.addCustomWidget('Performance Summary', 'chart', {
            type: 'bar',
            data: {
                labels: Object.keys(metrics),
                values: Object.values(metrics)
            }
        });
    });

    test('Test with timeline and network activity', async ({ page, allure }) => {
        const events = [];
        const startTime = Date.now();
        
        // Track events
        events.push({
            timestamp: Date.now(),
            action: 'Navigate to page',
            duration: 500,
            status: 'passed'
        });
        
        await page.goto('/');
        
        events.push({
            timestamp: Date.now(),
            action: 'Wait for content',
            duration: 200,
            status: 'passed'
        });
        
        await page.waitForSelector('h1');
        
        // Create execution timeline
        allure.createTimeline(events);
        
        // Mock network activity
        allure.attachNetworkActivity([
            {
                method: 'GET',
                url: 'https://api.example.com/data',
                status: 200,
                duration: 150,
                size: 2048
            },
            {
                method: 'POST',
                url: 'https://api.example.com/track',
                status: 204,
                duration: 50,
                size: 0
            }
        ]);
    });
});