# 🧪 Fixtures API Reference

> Complete reference for all available test fixtures in the framework

## Overview

Fixtures provide dependency injection for tests, making common functionality easily accessible. The framework includes both core fixtures (always available) and optional fixtures (feature-dependent).

## Table of Contents

- [Core Fixtures](#core-fixtures)
- [Optional Fixtures](#optional-fixtures)
- [Custom Fixtures](#custom-fixtures)
- [Usage Examples](#usage-examples)
- [Best Practices](#best-practices)

## Core Fixtures

These fixtures are always available and provide essential functionality.

### page
**Type**: `Page`  
**Source**: Playwright built-in  
**Purpose**: The main Playwright page object for browser interactions.

```javascript
test('Example test', async ({ page }) => {
    await page.goto('https://example.com');
    await page.click('#button');
});
```

### config
**Type**: `Object`  
**Source**: `core-fixtures.js`  
**Purpose**: Environment-specific configuration loaded from `config/{env}.json`.

```javascript
test('Access config', async ({ config }) => {
    console.log(config.baseURL);     // http://example.com
    console.log(config.timeout);     // 30000
    console.log(config.apiKey);      // your_api_key_here
});
```

**Properties:**
- `baseURL` (string): Application base URL
- `timeout` (number): Default timeout in milliseconds
- `apiKey` (string): API key from environment variables
- `apiSecret` (string): API secret from environment variables
- Custom properties from environment JSON files

### testData
**Type**: `Object`  
**Source**: `core-fixtures.js`  
**Purpose**: Comprehensive test data management with factory and static data access.

```javascript
test('Use test data', async ({ testData }) => {
    // Factory-generated data
    const user = testData.factory.user.generate();
    const product = testData.factory.product.build({ category: 'electronics' });
    
    // Static data from files
    const endpoints = testData.static.api.getEndpoint('users', 'create');
    const persona = testData.static.users.getPersona('admin');
    const constants = testData.static.common.constants;
    
    // Helper methods
    const apiEndpoint = testData.getEndpoint('users', 'list');
    const testUser = testData.getPersona('customer');
    const timeout = testData.getConstant('api.timeout');
});
```

**Methods:**
- `factory` (Object): Dynamic data generation
  - `user.generate(options)`: Generate user data
  - `product.generate(options)`: Generate product data
  - `order.generate(options)`: Generate order data
- `static` (Object): Static data loading
  - `api.getEndpoint(service, operation)`: Get API endpoint
  - `users.getPersona(role)`: Get user persona
  - `common.constants`: Get common constants
- `getEndpoint(service, endpoint)`: Helper for API endpoints
- `getPersona(role)`: Helper for user personas  
- `getConstant(path)`: Helper for nested constants

### logger
**Type**: `Object`  
**Source**: `core-fixtures.js`  
**Purpose**: Centralized logging with Winston integration.

```javascript
test('Logging example', async ({ logger }) => {
    logger.info('Test started');
    logger.debug('Debug information', { userId: 123 });
    logger.warn('This is a warning');
    logger.error('Something went wrong', { error: 'timeout' });
});
```

**Methods:**
- `info(message, meta?)`: Log info level
- `debug(message, meta?)`: Log debug level (only in debug mode)
- `warn(message, meta?)`: Log warning level
- `error(message, meta?)`: Log error level

### featureLoader
**Type**: `Object`  
**Source**: `core-fixtures.js`  
**Purpose**: Feature flag management and configuration.

```javascript
test('Check features', async ({ featureLoader }) => {
    if (featureLoader.isEnabled('performance')) {
        // Performance monitoring is enabled
    }
    
    const features = featureLoader.getEnabledFeatures();
    console.log('Enabled features:', features);
});
```

**Methods:**
- `isEnabled(featureName)`: Check if feature is enabled
- `getEnabledFeatures()`: Get list of enabled features
- `getFeatureConfig(featureName)`: Get feature-specific configuration

### allure
**Type**: `Object`  
**Source**: `core-fixtures.js`  
**Purpose**: Enhanced Allure reporting with comprehensive features.

```javascript
test('Allure enhanced test', async ({ allure }) => {
    // Core Allure methods
    allure.epic('E-commerce');
    allure.feature('Shopping Cart');
    allure.story('Add Items');
    allure.severity('critical');
    allure.owner('QA Team', 'qa@company.com');
    allure.tag('smoke', 'cart', 'purchase');
    
    // Links and documentation
    allure.link('Test Case', 'TC-001', 'https://jira.com/TC-001');
    allure.issue('Bug Report', 'BUG-123', 'https://jira.com/BUG-123');
    
    // Enhanced steps
    await allure.step('Add product to cart', async () => {
        // Test logic here
    });
    
    // Attachments
    const screenshot = await page.screenshot();
    allure.attachment('Page Screenshot', screenshot, 'image/png');
    
    // Environment info
    allure.addEnvironmentInfo('Browser', 'Chrome');
    allure.addEnvironmentInfo('Environment', 'staging');
});
```

**Methods:**
- `epic(name)`: Set epic level
- `feature(name)`: Set feature level
- `story(name)`: Set story level
- `severity(level)`: Set test severity
- `owner(name, email?)`: Set test owner
- `tag(...tags)`: Add test tags
- `label(name, value)`: Add custom label
- `parameter(name, value)`: Add test parameter
- `description(text)`: Set test description
- `link(name, url, type?)`: Add documentation link
- `issue(name, url, type?)`: Add issue link
- `attachment(name, content, type)`: Add file attachment
- `step(name, body)`: Create test step
- `addEnvironmentInfo(name, value)`: Add environment info

## Optional Fixtures

These fixtures are only available when their corresponding features are enabled in `playwright-features.config.js`.

### performance
**Type**: `Object|null`  
**Feature**: `performance`  
**Purpose**: Performance monitoring and Core Web Vitals tracking.

```javascript
test('Performance test', async ({ performance }) => {
    if (performance) {
        // Performance monitoring is enabled
        const metrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(metrics);
        await performance.generateReport('test-performance');
        
        // Optional Lighthouse audit
        const lighthouse = await performance.runLighthouse({
            categories: ['performance', 'accessibility']
        });
    }
});
```

**Methods:**
- `collectMetrics()`: Collect performance metrics
- `analyzePerformance(metrics)`: Analyze against thresholds
- `generateReport(name)`: Generate HTML performance report
- `runLighthouse(options)`: Run Lighthouse audit (if available)

### visualTesting
**Type**: `Object|null`  
**Feature**: `visualTesting`  
**Purpose**: Screenshot comparison and visual regression testing.

```javascript
test('Visual test', async ({ visualTesting, page }) => {
    if (visualTesting) {
        await page.goto('/dashboard');
        
        // Compare full page
        await visualTesting.compareScreenshot('dashboard-page');
        
        // Compare specific element
        await visualTesting.compareElement('#main-content', 'main-content');
        
        // Percy integration (if configured)
        await visualTesting.percySnapshot('Dashboard View');
    }
});
```

**Methods:**
- `compareScreenshot(name, options?)`: Compare full page screenshot
- `compareElement(selector, name, options?)`: Compare element screenshot
- `percySnapshot(name, options?)`: Take Percy snapshot (if available)
- `setThreshold(threshold)`: Set comparison threshold

### accessibility
**Type**: `Object|null`  
**Feature**: `accessibility`  
**Purpose**: WCAG compliance testing with axe-core.

```javascript
test('Accessibility test', async ({ accessibility, page }) => {
    if (accessibility) {
        await page.goto('/signup');
        
        // Check entire page
        const violations = await accessibility.checkPage();
        expect(violations.length).toBe(0);
        
        // Check specific element
        const formViolations = await accessibility.checkElement('#signup-form');
        
        // Generate accessibility report
        await accessibility.generateReport('signup-accessibility');
    }
});
```

**Methods:**
- `checkPage(options?)`: Check entire page for violations
- `checkElement(selector, options?)`: Check specific element
- `generateReport(name)`: Generate accessibility report
- `setRules(rules)`: Configure axe rules

### networkMock
**Type**: `Object|null`  
**Feature**: `networkMocking`  
**Purpose**: Network request mocking and recording.

```javascript
test('Network mocking test', async ({ networkMock, page }) => {
    if (networkMock) {
        // Mock API responses
        await networkMock.mock('**/api/users', {
            status: 200,
            body: [{ id: 1, name: 'Test User' }]
        });
        
        // Record network activity
        await networkMock.record('user-registration');
        
        // Simulate network delays
        await networkMock.delay('**/api/slow-endpoint', 3000);
        
        // Simulate network failures
        await networkMock.simulateFailure('**/api/error', 'failed');
        
        await page.goto('/users');
        
        // Stop recording
        await networkMock.stopRecording('user-registration');
    }
});
```

**Methods:**
- `mock(pattern, response)`: Mock network requests
- `delay(pattern, ms)`: Add delay to requests
- `simulateFailure(pattern, type)`: Simulate network failures
- `record(name)`: Start recording network activity
- `stopRecording(name)`: Stop recording and save
- `clearMocks()`: Clear all mocks

### enhancedApi
**Type**: `Object|null`  
**Feature**: `enhancedApi`  
**Purpose**: Enhanced HTTP client with retry logic and interceptors.

```javascript
test('API test', async ({ enhancedApi }) => {
    if (enhancedApi) {
        // GET request
        const users = await enhancedApi.get('/api/users');
        expect(users.status).toBe(200);
        
        // POST request with retry
        const newUser = await enhancedApi.post('/api/users', {
            body: { name: 'Test User', email: 'test@example.com' },
            retries: 3
        });
        
        // PUT request with custom headers
        await enhancedApi.put(`/api/users/${newUser.data.id}`, {
            body: { name: 'Updated User' },
            headers: { 'Authorization': 'Bearer token123' }
        });
        
        // DELETE request
        await enhancedApi.delete(`/api/users/${newUser.data.id}`);
    }
});
```

**Methods:**
- `get(url, options?)`: HTTP GET request
- `post(url, options?)`: HTTP POST request
- `put(url, options?)`: HTTP PUT request
- `delete(url, options?)`: HTTP DELETE request
- `patch(url, options?)`: HTTP PATCH request
- `request(options)`: Generic HTTP request

## Custom Fixtures

You can create custom fixtures for project-specific needs.

### Creating Custom Fixtures

```javascript
// src/fixtures/custom-fixtures.js
const customFixtures = {
    database: async ({}, use) => {
        const db = await connectToDatabase();
        await use(db);
        await db.close();
    },
    
    mockServer: async ({}, use) => {
        const server = startMockServer();
        await use(server);
        await server.stop();
    }
};

module.exports = { customFixtures };
```

### Using Custom Fixtures

```javascript
const { test } = require('@adp-marketplace/playwright-framework-fixtures');

test('Custom fixture test', async ({ database, mockServer }) => {
    // Use your custom fixtures
    const user = await database.findUser('test@example.com');
    await mockServer.mock('/api/orders', { orders: [] });
});
```

## Usage Examples

### Complete Test with Multiple Fixtures

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test.describe('E-commerce Checkout Flow', () => {
    test('@smoke Complete checkout process', async ({ 
        page,
        config,
        testData,
        logger,
        allure,
        performance,
        networkMock 
    }) => {
        // Set up test metadata
        allure.epic('E-commerce');
        allure.feature('Checkout');
        allure.story('Complete Purchase');
        allure.severity('critical');
        
        // Generate test data
        const user = testData.factory.user.generate();
        const product = testData.factory.product.build({ price: 99.99 });
        
        // Mock API if needed
        if (networkMock) {
            await networkMock.mock('**/api/payment', {
                status: 200,
                body: { success: true, transactionId: 'TXN123' }
            });
        }
        
        await allure.step('Navigate to product page', async () => {
            await page.goto(`${config.baseURL}/products/${product.id}`);
            logger.info('Navigated to product page', { productId: product.id });
        });
        
        await allure.step('Add product to cart', async () => {
            await page.click('#add-to-cart');
            await page.waitForSelector('.cart-notification');
            logger.info('Product added to cart');
        });
        
        await allure.step('Complete checkout', async () => {
            await page.goto(`${config.baseURL}/checkout`);
            await page.fill('#email', user.email);
            await page.fill('#card-number', '4111111111111111');
            await page.click('#complete-order');
            
            // Wait for success message
            await page.waitForSelector('.order-success');
            logger.info('Order completed successfully');
        });
        
        // Collect performance metrics
        if (performance) {
            const metrics = await performance.collectMetrics();
            expect(metrics.webVitals.LCP).toBeLessThan(3000);
            await performance.generateReport('checkout-performance');
        }
        
        // Add evidence to report
        const screenshot = await page.screenshot();
        allure.attachment('Order Success', screenshot, 'image/png');
    });
});
```

### Feature-Safe Testing

```javascript
test('Safe feature usage', async ({ 
    performance, 
    visualTesting, 
    accessibility,
    logger 
}) => {
    // Always check if optional features are available
    const enabledFeatures = [];
    
    if (performance) {
        enabledFeatures.push('performance');
        const metrics = await performance.collectMetrics();
        logger.info('Performance metrics collected', metrics.webVitals);
    }
    
    if (visualTesting) {
        enabledFeatures.push('visual');
        await visualTesting.compareScreenshot('homepage');
        logger.info('Visual comparison completed');
    }
    
    if (accessibility) {
        enabledFeatures.push('accessibility');
        const violations = await accessibility.checkPage();
        logger.info('Accessibility check completed', { violations: violations.length });
    }
    
    logger.info('Test completed with features', { enabled: enabledFeatures });
});
```

## Best Practices

### 1. Always Check Optional Fixtures
```javascript
// ✅ Good
if (performance) {
    await performance.collectMetrics();
}

// ❌ Bad
await performance.collectMetrics(); // Will crash if disabled
```

### 2. Use Structured Logging
```javascript
// ✅ Good
logger.info('User action completed', {
    action: 'login',
    userId: user.id,
    duration: Date.now() - startTime
});

// ❌ Bad
console.log('User logged in');
```

### 3. Leverage Test Data Helpers
```javascript
// ✅ Good
const apiUrl = testData.getEndpoint('users', 'create');
const adminUser = testData.getPersona('admin');

// ❌ Bad
const apiUrl = 'http://localhost:3000/api/users';
const adminUser = { role: 'admin', email: 'admin@test.com' };
```

### 4. Use Allure for Rich Reporting
```javascript
// ✅ Good
await allure.step('Login process', async () => {
    allure.parameter('email', user.email);
    await loginPage.login(user.email, user.password);
});

// ❌ Bad
await loginPage.login(user.email, user.password);
```

### 5. Handle Feature Dependencies
```javascript
// ✅ Good
test.skip(!performance, 'Performance monitoring required');

// Or check in test
if (!performance) {
    console.log('Performance monitoring disabled, skipping metrics');
    return;
}
```

---

**Next Steps:**
- [📄 Page Objects API](./page-objects.md) - Learn about base page object classes
- [🌐 API Client](./api-client.md) - HTTP client documentation
- [📊 Reporters](./reporters.md) - Custom reporter development