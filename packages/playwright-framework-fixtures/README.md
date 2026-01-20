# @adp-marketplace/playwright-framework-fixtures

Reusable Playwright fixtures for the ADP Marketplace testing framework. This package provides modular, composable fixtures that can be used across multiple projects.

## Features

- 🧩 **Modular Design** - Individual fixture sets for different testing needs
- 🔄 **Composable** - Mix and match fixtures as needed
- ⚡ **Feature-based** - Fixtures are enabled/disabled based on feature configuration
- 🎯 **Framework Agnostic** - Can be extended by any application
- 📦 **Zero Setup** - Works out of the box with sensible defaults

## Installation

```bash
npm install @adp-marketplace/playwright-framework-fixtures
```

## Quick Start

### Basic Usage

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test('example test', async ({ page, navigateTo, logger }) => {
    await navigateTo('/dashboard');
    logger.info('Navigated to dashboard');
    
    // Your test logic here
});
```

### Extending with Application-Specific Fixtures

```javascript
const { test: frameworkTest } = require('@adp-marketplace/playwright-framework-fixtures');
const { MyPageObject } = require('../pageObjects/MyPageObject');

const test = frameworkTest.extend({
    myPage: async ({ page }, use) => {
        const myPage = new MyPageObject(page);
        await use(myPage);
    }
});

test('application test', async ({ page, myPage, performance }) => {
    await myPage.doSomething();
    
    if (performance) {
        const metrics = await performance.collectMetrics();
        expect(metrics.webVitals.LCP).toBeLessThan(2500);
    }
});
```

## Available Fixtures

### Core Fixtures
- **`navigateTo`** - Navigate to URLs with automatic base URL resolution
- **`config`** - Access to environment configuration
- **`testData`** - Test data factory for generating test data
- **`logger`** - Winston logger instance
- **`featureLoader`** - Feature flag management

### API Testing Fixtures
- **`api`** - Basic API client for HTTP requests
- **`enhancedApi`** - Advanced API client with retry logic and interceptors

### Visual Testing Fixtures
- **`visualTesting`** - Screenshot comparison and visual regression testing

### Accessibility Fixtures
- **`accessibility`** - WCAG compliance testing with axe-core

### Network Fixtures
- **`networkMock`** - Request mocking and network simulation

### Performance Fixtures
- **`performance`** - Core Web Vitals monitoring and performance metrics

## Fixture Sets

You can also import individual fixture sets for custom composition:

```javascript
const { 
    baseTest,
    coreFixtures, 
    apiFixtures, 
    performanceFixtures 
} = require('@adp-marketplace/playwright-framework-fixtures');

// Create a custom test with only specific fixtures
const customTest = baseTest.extend({
    ...coreFixtures,
    ...apiFixtures,
    // Skip visual and performance fixtures
});
```

## Feature Configuration

Fixtures are automatically enabled/disabled based on your feature configuration:

```javascript
// playwright-features.config.js
module.exports = {
    features: {
        visualTesting: false,      // visualTesting fixture will return null
        performance: true,         // performance fixture will be available
        accessibility: false,     // accessibility fixture will return null
        networkMocking: true,      // networkMock fixture will be available
    }
};
```

## Architecture

```
Framework Fixtures Package (Reusable)
├── Core Fixtures (always available)
├── API Fixtures (framework-level API clients)
├── Visual Fixtures (screenshot comparison)
├── Accessibility Fixtures (WCAG testing)
├── Network Fixtures (request mocking)
└── Performance Fixtures (metrics collection)

Application Level (Project-specific)
├── extends Framework Fixtures
├── adds application-specific page objects
├── adds custom API wrappers
└── adds project-specific utilities
```

## Examples

### Using All Framework Fixtures

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test('@smoke API and UI test', async ({ 
    page, 
    navigateTo, 
    enhancedApi, 
    performance,
    logger 
}) => {
    // API testing
    const response = await enhancedApi.get('/api/users');
    expect(response.status).toBe(200);
    
    // UI testing
    await navigateTo('/users');
    
    // Performance monitoring
    if (performance) {
        const metrics = await performance.collectMetrics();
        logger.info('Performance metrics:', metrics.webVitals);
    }
});
```

### Custom Fixture Composition

```javascript
const { 
    baseTest, 
    coreFixtures, 
    apiFixtures 
} = require('@adp-marketplace/playwright-framework-fixtures');

// API-only test suite
const apiTest = baseTest.extend({
    ...coreFixtures,
    ...apiFixtures
});

apiTest('API only test', async ({ enhancedApi, logger }) => {
    const response = await enhancedApi.get('/api/health');
    logger.info('Health check:', response.data);
});
```

## Best Practices

1. **Use feature flags** - Only enable features you need
2. **Extend, don't replace** - Build on framework fixtures instead of recreating them
3. **Keep applications minimal** - Put reusable logic in the framework
4. **Check fixture availability** - Always check if optional features are enabled

```javascript
test('safe feature usage', async ({ performance, visualTesting }) => {
    // Always check if optional fixtures are available
    if (performance) {
        await performance.collectMetrics();
    }
    
    if (visualTesting) {
        await visualTesting.compareScreenshot('homepage');
    }
});
```

## Further Documentation

For comprehensive test development guides and framework usage:

- 📚 [Complete Framework Documentation](../../docs/README.md)
- 🧪 [Fixtures API Reference](../../docs/api/fixtures.md)
- ⚡ [Quick Start Guide](../../docs/quick-start.md)
- 📝 [Test Creation Guide](../../docs/test-creation-guide.md)

## License

ISC