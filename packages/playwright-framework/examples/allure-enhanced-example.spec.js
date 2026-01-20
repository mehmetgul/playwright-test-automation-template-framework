// const { test, expect, AllureEnhanced } = require('../src/fixtures/custom-fixtures');

// // Example test demonstrating all Allure features
// test.describe('Allure Enhanced Features Demo', () => {
//     test.beforeEach(async ({ testInfo }) => {
//         // Set test description with markdown
//         AllureEnhanced.setDescription(`
// This test demonstrates all enhanced Allure reporting features.
// It showcases how to create rich, visual test reports with maximum detail.

// **Key Features Demonstrated:**
// - Behavior-driven structure
// - Visual comparisons
// - Performance metrics
// - API request/response details
// - Custom widgets
// - Execution timeline
//         `);
//     });

//     test('@e2e @critical Enhanced E-Commerce Purchase Flow', async ({ 
//         page, 
//         basePage, 
//         api, 
//         testData, 
//         allure,
//         performance,
//         visualTesting 
//     }) => {
//         // Set behavior-driven structure
//         allure.addBehavior(
//             'E-Commerce Platform',
//             'Purchase Flow',
//             'Complete purchase with visual validation'
//         );
        
//         // Set test metadata
//         allure.setOwner('QA Team', 'qa-team@company.com');
//         allure.setSeverity('critical');
//         allure.addTags('purchase', 'payment', 'e2e', 'visual');
//         allure.setLayer('e2e');
        
//         // Add test documentation links
//         allure.addLinks({
//             issue: 'JIRA-1234',
//             tms: 'TC-5678',
//             documentation: 'https://docs.company.com/purchase-flow'
//         });
        
//         // Test data generation with reporting
//         const userData = await allure.step('Generate test user data', async () => {
//             const user = testData.factory.user.generate();
//             testData.generated.users.push(user);
            
//             return user;
//         }, {
//             parameters: {
//                 userType: 'standard',
//                 locale: 'en-US'
//             },
//             json: user
//         });
        
//         // Navigate to homepage with screenshot
//         await allure.step('Navigate to homepage', async () => {
//             await page.goto('/');
//             await basePage.waitForPageLoad();
            
//             const screenshot = await page.screenshot();
//             return screenshot;
//         }, {
//             screenshot: await page.screenshot()
//         });
        
//         // API test with request/response capture
//         await allure.step('Verify product API', async () => {
//             const request = {
//                 method: 'GET',
//                 url: '/api/products',
//                 headers: { 'Accept': 'application/json' }
//             };
            
//             const startTime = Date.now();
//             const response = await api.get('/api/products');
//             const duration = Date.now() - startTime;
            
//             allure.addApiDetails(request, {
//                 status: response.status,
//                 statusText: response.statusText,
//                 headers: response.headers,
//                 body: await response.json(),
//                 duration
//             });
            
//             expect(response.status).toBe(200);
//         });
        
//         // Search for product with timing
//         const searchTime = await allure.step('Search for product', async () => {
//             const start = Date.now();
            
//             await basePage.fillInput('#search', 'laptop');
//             await basePage.clickElement('#search-button');
//             await basePage.waitForElement('.product-results');
            
//             return Date.now() - start;
//         }, {
//             parameters: {
//                 searchTerm: 'laptop',
//                 category: 'electronics'
//             }
//         });
        
//         // Visual comparison (if enabled)
//         if (visualTesting) {
//             await allure.step('Visual validation of search results', async () => {
//                 const comparison = await visualTesting.compareSnapshot('search-results');
                
//                 if (comparison && !comparison.passed) {
//                     allure.addVisualComparison(
//                         'Search Results',
//                         comparison.expected,
//                         comparison.actual,
//                         comparison.diff
//                     );
//                 }
//             });
//         }
        
//         // Add product to cart with network activity
//         const networkActivity = [];
//         page.on('request', req => {
//             if (req.url().includes('/api/')) {
//                 networkActivity.push({
//                     method: req.method(),
//                     url: req.url(),
//                     timestamp: Date.now()
//                 });
//             }
//         });
        
//         await allure.step('Add product to cart', async () => {
//             await basePage.clickElement('.product-card:first-child .add-to-cart');
//             await basePage.waitForElement('.cart-notification');
            
//             // Verify cart update
//             const cartCount = await basePage.getElementText('.cart-count');
//             expect(cartCount).toBe('1');
//         });
        
//         // Checkout process with multiple steps
//         await allure.step('Complete checkout process', async () => {
//             // Go to cart
//             await allure.step('Navigate to cart', async () => {
//                 await basePage.clickElement('.cart-icon');
//                 await basePage.waitForElement('.cart-page');
//             });
            
//             // Fill shipping info
//             await allure.step('Fill shipping information', async () => {
//                 await basePage.fillInput('#shipping-name', userData.name);
//                 await basePage.fillInput('#shipping-address', userData.address);
//                 await basePage.fillInput('#shipping-city', userData.city);
//                 await basePage.fillInput('#shipping-zip', userData.zipCode);
//             }, {
//                 parameters: {
//                     name: userData.name,
//                     city: userData.city
//                 }
//             });
            
//             // Fill payment info
//             await allure.step('Fill payment information', async () => {
//                 await basePage.fillInput('#card-number', '4111111111111111');
//                 await basePage.fillInput('#card-expiry', '12/25');
//                 await basePage.fillInput('#card-cvv', '123');
//             }, {
//                 parameters: {
//                     cardType: 'Visa',
//                     lastFourDigits: '1111'
//                 }
//             });
            
//             // Submit order
//             await allure.step('Submit order', async () => {
//                 await basePage.clickElement('#submit-order');
//                 await basePage.waitForElement('.order-confirmation');
                
//                 const orderId = await basePage.getElementText('.order-id');
//                 expect(orderId).toMatch(/ORDER-\d+/);
                
//                 return orderId;
//             });
//         });
        
//         // Collect performance metrics
//         if (performance) {
//             const metrics = await performance.collectMetrics();
//             allure.addPerformanceMetrics(metrics);
            
//             // Add custom performance widget
//             allure.addCustomWidget('Performance Overview', 'chart', {
//                 type: 'line',
//                 data: {
//                     labels: ['FCP', 'LCP', 'TTI', 'TBT'],
//                     values: [metrics.FCP, metrics.LCP, metrics.TTI, metrics.TBT]
//                 }
//             });
//         }
        
//         // Add timing information
//         allure.addTimingInfo({
//             setup: 150,
//             execution: searchTime + 2000,
//             teardown: 50,
//             total: searchTime + 2200
//         });
        
//         // Attach network activity
//         allure.attachNetworkActivity(networkActivity.map(req => ({
//             ...req,
//             status: 200,
//             duration: Math.random() * 500,
//             size: Math.random() * 10000
//         })));
        
//         // Create execution timeline
//         allure.createTimeline([
//             { timestamp: Date.now() - 5000, action: 'Test Started', duration: 0, status: 'started' },
//             { timestamp: Date.now() - 4500, action: 'Navigation', duration: 500, status: 'passed' },
//             { timestamp: Date.now() - 3500, action: 'Product Search', duration: searchTime, status: 'passed' },
//             { timestamp: Date.now() - 2000, action: 'Add to Cart', duration: 800, status: 'passed' },
//             { timestamp: Date.now() - 1000, action: 'Checkout', duration: 1000, status: 'passed' },
//             { timestamp: Date.now(), action: 'Test Completed', duration: 0, status: 'passed' }
//         ]);
        
//         // Add test history (mock data for demo)
//         allure.addHistoryData('Enhanced E-Commerce Purchase Flow', [
//             { date: new Date(Date.now() - 86400000).toISOString(), status: 'passed', duration: 4500, retries: 0 },
//             { date: new Date(Date.now() - 172800000).toISOString(), status: 'failed', duration: 3200, retries: 1 },
//             { date: new Date(Date.now() - 259200000).toISOString(), status: 'passed', duration: 4800, retries: 0 }
//         ]);
        
//         // Add custom metrics widget
//         allure.addCustomWidget('Test Metrics Summary', 'table', {
//             headers: ['Metric', 'Value', 'Status'],
//             rows: [
//                 ['API Response Time', '245ms', 'Good'],
//                 ['Page Load Time', '1.2s', 'Good'],
//                 ['Search Results', '15 items', 'Expected'],
//                 ['Cart Operations', '3', 'Completed']
//             ]
//         });
//     });

//     test('@api @high API Integration Test with Allure', async ({ api, allure, testData }) => {
//         allure.addBehavior('API Testing', 'User Management', 'Create and verify user');
//         allure.setSeverity('normal');
//         allure.setOwner('API Team', 'api@company.com');
        
//         // Create user via API
//         const newUser = await allure.step('Create new user via API', async () => {
//             const userData = testData.factory.user.generate();
            
//             const request = {
//                 method: 'POST',
//                 url: '/api/users',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: userData
//             };
            
//             const startTime = Date.now();
//             const response = await api.post('/api/users', userData);
//             const duration = Date.now() - startTime;
            
//             const responseBody = await response.json();
            
//             allure.addApiDetails(request, {
//                 status: response.status,
//                 statusText: response.statusText,
//                 headers: response.headers,
//                 body: responseBody,
//                 duration
//             });
            
//             expect(response.status).toBe(201);
//             return responseBody;
//         });
        
//         // Verify user creation
//         await allure.step('Verify user was created', async () => {
//             const response = await api.get(`/api/users/${newUser.id}`);
//             const user = await response.json();
            
//             expect(user.email).toBe(newUser.email);
//             expect(user.name).toBe(newUser.name);
//         }, {
//             json: { userId: newUser.id, email: newUser.email }
//         });
//     });

//     test('@accessibility Accessibility Test with Allure', async ({ page, basePage, allure }) => {
//         allure.addBehavior('Accessibility', 'WCAG Compliance', 'Homepage accessibility check');
//         allure.setSeverity('normal');
//         allure.addTags('accessibility', 'wcag', 'a11y');
        
//         await page.goto('/');
        
//         // Run accessibility scan
//         await allure.step('Run accessibility scan', async () => {
//             // Mock accessibility results for demo
//             const violations = [
//                 {
//                     id: 'color-contrast',
//                     impact: 'serious',
//                     description: 'Elements must have sufficient color contrast',
//                     nodes: 2
//                 }
//             ];
            
//             allure.attachment('Accessibility Violations', JSON.stringify(violations, null, 2), 'application/json');
            
//             // Add custom widget for accessibility summary
//             allure.addCustomWidget('Accessibility Summary', 'metric', {
//                 total: 50,
//                 passed: 48,
//                 failed: 2,
//                 skipped: 0
//             });
//         });
//     });
// });

// // Example of test with console logs
// test('Test with Console Logs', async ({ page, allure }) => {
//     const consoleLogs = [];
    
//     page.on('console', msg => {
//         consoleLogs.push({
//             type: msg.type(),
//             text: msg.text(),
//             timestamp: Date.now()
//         });
//     });
    
//     await page.goto('/');
    
//     // Simulate some console activity
//     await page.evaluate(() => {
//         console.log('Page loaded successfully');
//         console.warn('This is a warning message');
//         console.error('This is an error message');
//     });
    
//     // Attach console logs at the end
//     allure.attachConsoleLogs(consoleLogs);
// });