# Modular Fixture Architecture

## Overview

The testing framework now uses a **modular fixture architecture** that separates reusable framework-level fixtures from application-specific customizations.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LEVEL                        │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           src/fixtures/custom-fixtures.js              │ │
│  │  • basePage (application-specific)                     │ │
│  │  • userApi (application-specific)                      │ │
│  │  • extends framework fixtures                          │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                                │ extends
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                   FRAMEWORK LEVEL                           │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │    packages/playwright-framework-fixtures/              │ │
│  │  ┌───────────────┬──────────────┬─────────────────────┐ │ │
│  │  │ Core Fixtures │ API Fixtures │ Feature Fixtures    │ │ │
│  │  │ • navigateTo  │ • api        │ • visualTesting     │ │ │
│  │  │ • config      │ • enhancedApi│ • accessibility     │ │ │
│  │  │ • testData    │              │ • networkMock       │ │ │
│  │  │ • logger      │              │ • performance       │ │ │
│  │  └───────────────┴──────────────┴─────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                                │ uses
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                     CORE UTILITIES                          │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │    packages/playwright-framework/                       │ │
│  │  • UIInteractions                                       │ │
│  │  • NavigationUtils                                      │ │
│  │  • Logger, Config, TestData, etc.                      │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Package Structure

### Framework Fixtures Package (`@adp-marketplace/playwright-framework-fixtures`)

```
packages/playwright-framework-fixtures/
├── index.js                    # Main entry point
├── package.json               
├── README.md                  
└── src/
    ├── core-fixtures.js       # Navigation, config, testData, logger
    ├── api-fixtures.js        # API clients and HTTP testing
    ├── visual-fixtures.js     # Screenshot comparison
    ├── accessibility-fixtures.js # WCAG compliance testing
    ├── network-fixtures.js    # Request mocking
    └── performance-fixtures.js # Performance monitoring
```

### Application Fixtures (`src/fixtures/custom-fixtures.js`)

```javascript
// Minimal application-specific fixtures
const { test: frameworkTest, expect } = require('@adp-marketplace/playwright-framework-fixtures');

const test = frameworkTest.extend({
    basePage: async ({ page }, use) => {
        const basePage = new BasePage(page);
        await use(basePage);
    },
    // Only application-specific fixtures here
});
```

## Benefits

### 🔄 **Reusability**
- Framework fixtures can be used across multiple projects
- No code duplication between projects
- Consistent patterns across teams

### 🧩 **Modularity**
- Import only the fixture sets you need
- Mix and match different capabilities
- Easy to extend without modifying core

### ⚡ **Performance**
- Conditional loading based on feature flags
- Smaller bundle size for simple projects
- No unused dependencies

### 🛠️ **Maintainability**
- Single source of truth for framework fixtures
- Easy updates through package versioning
- Clear separation of concerns

## Usage Examples

### Basic Usage

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test('framework test', async ({ navigateTo, logger, config }) => {
    logger.info(`Testing on: ${config.baseURL}`);
    await navigateTo('/dashboard');
});
```

### Application-Specific Usage

```javascript
const { test, expect } = require('../../src/fixtures/custom-fixtures');

test('app test', async ({ basePage, userApi, performance }) => {
    await basePage.ui.clickElement('#login');
    const userData = await userApi.getCurrentUser();
    
    if (performance) {
        const metrics = await performance.collectMetrics();
        expect(metrics.webVitals.LCP).toBeLessThan(2500);
    }
});
```

### Custom Composition

```javascript
const { 
    baseTest, 
    coreFixtures, 
    apiFixtures 
} = require('@adp-marketplace/playwright-framework-fixtures');

// Create API-only test suite
const apiTest = baseTest.extend({
    ...coreFixtures,
    ...apiFixtures
});
```

## Migration Guide

### From Old Architecture

**Before:**
```javascript
// Everything in one big fixtures file
const test = baseTest.extend({
    navigateTo: ...,    // Framework-level
    config: ...,        // Framework-level  
    basePage: ...,      // Application-level
    visualTesting: ..., // Framework-level
    // 150+ lines of mixed concerns
});
```

**After:**
```javascript
// Framework fixtures (reusable across projects)
const frameworkTest = baseTest.extend({
    ...coreFixtures,
    ...apiFixtures,
    ...visualFixtures,
    // etc.
});

// Application fixtures (project-specific only)
const test = frameworkTest.extend({
    basePage: ...,      // Application-specific
    userApi: ...,       // Application-specific
    // ~20 lines of application logic
});
```

## Feature Configuration

Fixtures automatically respect feature flags:

```javascript
// playwright-features.config.js
module.exports = {
    features: {
        visualTesting: false,    // visualTesting fixture = null
        performance: true,       // performance fixture available
        networkMocking: true,    // networkMock fixture available
    }
};
```

## Best Practices

1. **Keep applications minimal** - Only application-specific logic in `src/fixtures/`
2. **Use feature flags** - Enable only what you need
3. **Check availability** - Always check if optional fixtures are available
4. **Extend, don't replace** - Build on framework fixtures
5. **Update framework first** - Put reusable logic in framework packages

## File Locations

- **Framework fixtures**: `packages/playwright-framework-fixtures/`
- **Application fixtures**: `src/fixtures/custom-fixtures.js`
- **Core utilities**: `packages/playwright-framework/`
- **Page objects**: `src/pageObjects/`
- **Test data**: `test-data/`

This architecture provides a clean separation between reusable framework code and project-specific customizations, making the framework truly portable and maintainable.