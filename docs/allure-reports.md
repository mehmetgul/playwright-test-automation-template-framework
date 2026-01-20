# 📊 Allure Reports Guide

> Comprehensive guide to generating beautiful, interactive test reports with Allure

## Overview

Allure Framework provides one of the most comprehensive and visually appealing test reporting solutions. This framework includes enhanced Allure integration with three levels of complexity to match your experience level.

## Table of Contents

- [Quick Start](#quick-start)
- [Allure Levels](#allure-levels)
- [Basic Usage](#basic-usage)
- [Advanced Features](#advanced-features)
- [Report Configuration](#report-configuration)
- [Custom Widgets](#custom-widgets)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Quick Start

### Installation & Setup

Allure is pre-configured in the framework. Just run your tests and generate reports:

```bash
# Run tests (generates allure-results)
npm test

# Generate and open report
npm run allure:generate
npm run allure:open

# Or combined
npm run allure:serve
```

### First Allure Test

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test('My first Allure test', async ({ page, allure }) => {
    // Basic metadata
    allure.epic('Getting Started');
    allure.feature('Basic Testing');
    allure.story('First Test');
    allure.severity('normal');
    
    await allure.step('Navigate to homepage', async () => {
        await page.goto('https://example.com');
    });
    
    await allure.step('Verify page title', async () => {
        const title = await page.title();
        expect(title).toContain('Example');
    });
});
```

## Allure Levels

The framework provides three levels of Allure utilities:

### 1. SimpleAllure (Beginners)
Perfect for teams new to Allure - hides complexity and provides simple methods.

```javascript
const { SimpleAllure } = require('@adp-marketplace/playwright-framework');

test('Simple Allure example', async ({ page, allure }) => {
    // One-line setup
    SimpleAllure.setup(allure, 'smoke', 'User Login');
    
    // Simple steps
    await SimpleAllure.step(allure, 'Open login page', async () => {
        await page.goto('/login');
    });
    
    await SimpleAllure.step(allure, 'Login user', async () => {
        await page.fill('#email', 'user@example.com');
        await page.fill('#password', 'password');
        await page.click('#login-button');
    });
    
    // Easy comparisons
    const apiCount = 5;
    const uiCount = 5;
    SimpleAllure.compare(allure, 'API Users', apiCount, 'UI Users', uiCount);
    
    // Simple attachments
    await SimpleAllure.screenshot(allure, page, 'Login Success');
});
```

**SimpleAllure Methods:**
- `setup(allure, severity, title)` - Quick test setup
- `step(allure, name, body)` - Create test step
- `compare(allure, label1, value1, label2, value2)` - Compare values
- `screenshot(allure, page, name)` - Take and attach screenshot
- `data(allure, name, object)` - Attach JSON data

### 2. AllureTestUtils (Intermediate)
Standardized utilities for consistent test setup across teams.

```javascript
const { AllureTestUtils } = require('@adp-marketplace/playwright-framework');

test('Intermediate Allure example', async ({ page, allure }) => {
    // Quick setup for common scenarios
    AllureTestUtils.quickSetup(allure, 'critical');
    
    // Or detailed configuration
    AllureTestUtils.setupTestMetadata(allure, {
        epic: 'E-commerce',
        feature: 'Shopping Cart',
        story: 'Add Items',
        severity: 'critical',
        owner: 'Cart Team',
        tags: ['smoke', 'cart', 'purchase']
    });
    
    // Enhanced steps with automatic attachments
    await AllureTestUtils.createStep(allure, 'Add product to cart', async () => {
        await page.goto('/products/1');
        await page.click('#add-to-cart');
        
        // Return data to be attached
        return {
            productId: 1,
            cartCount: await page.textContent('.cart-count')
        };
    }, {
        screenshot: await page.screenshot(),
        description: 'Selecting dropdown option and verifying selection'
    });
    
    // API step with automatic request/response logging
    await AllureTestUtils.apiStep(allure, 'Verify cart via API', async () => {
        const response = await fetch('/api/cart');
        const cart = await response.json();
        expect(cart.items.length).toBe(1);
        return { response, cart };
    });
    
    // Performance step
    await AllureTestUtils.performanceStep(allure, 'Check page performance', async () => {
        // Performance monitoring logic
        return { loadTime: 1200, lcp: 800 };
    });
});
```

**AllureTestUtils Methods:**
- `quickSetup(allure, severity)` - Quick test configuration
- `setupTestMetadata(allure, config)` - Detailed test setup
- `createStep(allure, name, body, options)` - Enhanced step with attachments
- `apiStep(allure, name, body)` - API-specific step
- `performanceStep(allure, name, body)` - Performance monitoring step
- `addTestEnvironment(allure, env)` - Add environment information

### 3. AllureEnhanced (Advanced)
Full control over all Allure capabilities for complex reporting needs.

```javascript
test('Advanced Allure example', async ({ page, allure }) => {
    // Comprehensive test setup
    allure.epic('E-commerce Platform');
    allure.feature('User Account Management');
    allure.story('Profile Update');
    allure.severity('critical');
    allure.owner('Profile Team', 'profile-team@company.com');
    allure.tag('regression', 'user-profile', 'data-validation');
    allure.label('layer', 'ui');
    allure.label('testType', 'functional');
    
    // Links and documentation
    allure.link('User Story', 'US-456', 'https://jira.company.com/US-456');
    allure.link('Test Case', 'TC-789', 'https://testrail.company.com/TC-789');
    allure.issue('Known Issue', 'BUG-123', 'https://jira.company.com/BUG-123');
    
    // Detailed description
    allure.description(`
        This test validates the user profile update functionality:
        
        **Test Objectives:**
        - Verify form validation
        - Confirm data persistence
        - Check UI feedback
        
        **Prerequisites:**
        - User must be logged in
        - Profile data must exist
    `);
    
    // Parameters for data-driven testing
    allure.parameter('userType', 'premium');
    allure.parameter('testEnvironment', 'staging');
    
    await allure.step('Login and navigate to profile', async () => {
        await page.goto('/login');
        await page.fill('#email', 'premium@example.com');
        await page.fill('#password', 'secure123');
        await page.click('#login-button');
        
        // Wait for redirect and navigate to profile
        await page.waitForURL('**/dashboard');
        await page.click('#profile-link');
        
        // Attach current state
        const screenshot = await page.screenshot();
        allure.attachment('Profile Page Loaded', screenshot, 'image/png');
    });
    
    await allure.step('Update profile information', async () => {
        const newData = {
            firstName: 'John',
            lastName: 'Doe',
            phone: '+1-555-0123'
        };
        
        // Fill form
        await page.fill('#firstName', newData.firstName);
        await page.fill('#lastName', newData.lastName);
        await page.fill('#phone', newData.phone);
        
        // Attach form data
        allure.attachment('Form Data', JSON.stringify(newData, null, 2), 'application/json');
        
        // Submit form
        await page.click('#save-profile');
        await page.waitForSelector('.success-message');
        
        // Verify success message
        const successText = await page.textContent('.success-message');
        allure.attachment('Success Message', successText, 'text/plain');
        
        expect(successText).toContain('Profile updated successfully');
    });
    
    await allure.step('Verify data persistence', async () => {
        // Refresh page and verify data
        await page.reload();
        await page.waitForLoadState('networkidle');
        
        const firstName = await page.inputValue('#firstName');
        const lastName = await page.inputValue('#lastName');
        const phone = await page.inputValue('#phone');
        
        // Create verification widget
        allure.addCustomWidget('Profile Verification', 'table', {
            headers: ['Field', 'Expected', 'Actual', 'Status'],
            rows: [
                ['First Name', 'John', firstName, firstName === 'John' ? '✅' : '❌'],
                ['Last Name', 'Doe', lastName, lastName === 'Doe' ? '✅' : '❌'],
                ['Phone', '+1-555-0123', phone, phone === '+1-555-0123' ? '✅' : '❌']
            ]
        });
        
        expect(firstName).toBe('John');
        expect(lastName).toBe('Doe');
        expect(phone).toBe('+1-555-0123');
    });
    
    // Add environment information
    allure.addEnvironmentInfo('Browser', 'Chrome 120');
    allure.addEnvironmentInfo('OS', 'macOS Ventura');
    allure.addEnvironmentInfo('Test Data', 'Premium User Profile');
});
```

## Advanced Features

### Behavior-Driven Structure
Organize tests in Epic → Feature → Story hierarchy:

```javascript
// Epic level (business capability)
allure.epic('E-commerce Platform');

// Feature level (functional area)
allure.feature('Shopping Cart');

// Story level (user story)
allure.story('Add Multiple Items');
```

### Rich Attachments

```javascript
// Screenshots
const screenshot = await page.screenshot();
allure.attachment('Page State', screenshot, 'image/png');

// JSON Data
allure.attachment('API Response', JSON.stringify(apiData, null, 2), 'application/json');

// HTML Content
const pageHTML = await page.content();
allure.attachment('Page HTML', pageHTML, 'text/html');

// Text files
allure.attachment('Console Logs', consoleOutput, 'text/plain');

// Binary files
const pdfBuffer = await generateReport();
allure.attachment('Test Report', pdfBuffer, 'application/pdf');
```

### API Testing Integration

```javascript
await allure.step('API User Creation', async () => {
    const requestData = { name: 'Test User', email: 'test@example.com' };
    
    // Add API details
    allure.addApiDetails(
        {
            method: 'POST',
            url: '/api/users',
            headers: { 'Content-Type': 'application/json' },
            body: requestData
        },
        {
            status: 201,
            statusText: 'Created',
            headers: { 'Content-Type': 'application/json' },
            body: { id: 123, ...requestData },
            duration: 245
        }
    );
    
    const response = await apiClient.post('/api/users', requestData);
    expect(response.status).toBe(201);
});
```

### Performance Integration

```javascript
await allure.step('Performance Analysis', async () => {
    const metrics = await performance.collectMetrics();
    
    // Add performance widget
    allure.addCustomWidget('Core Web Vitals', 'chart', {
        type: 'bar',
        data: {
            labels: ['FCP', 'LCP', 'FID', 'CLS'],
            values: [
                metrics.webVitals.FCP,
                metrics.webVitals.LCP,
                metrics.webVitals.FID,
                metrics.webVitals.CLS * 1000 // Scale CLS for visibility
            ]
        }
    });
    
    // Performance assertions
    expect(metrics.webVitals.LCP).toBeLessThan(2500);
    expect(metrics.webVitals.FCP).toBeLessThan(1800);
});
```

### Visual Testing Integration

```javascript
await allure.step('Visual Regression Check', async () => {
    if (visualTesting) {
        // Take screenshots for comparison
        const beforeChanges = await page.screenshot();
        allure.attachment('Before Changes', beforeChanges, 'image/png');
        
        // Make changes to UI
        await page.click('#toggle-theme');
        await page.waitForTimeout(500);
        
        const afterChanges = await page.screenshot();
        allure.attachment('After Changes', afterChanges, 'image/png');
        
        // Run visual comparison
        const comparison = await visualTesting.compareScreenshot('theme-toggle');
        allure.attachment('Visual Diff', comparison.diff, 'image/png');
        
        expect(comparison.passed).toBe(true);
    }
});
```

## Custom Widgets

Create interactive widgets for rich data visualization:

### Summary Tables

```javascript
allure.addCustomWidget('Test Summary', 'table', {
    headers: ['Step', 'Duration', 'Status', 'Notes'],
    rows: [
        ['Login', '1.2s', '✅ Pass', 'Standard flow'],
        ['Navigation', '0.8s', '✅ Pass', 'Fast response'],
        ['Form Submit', '2.1s', '⚠️ Slow', 'Consider optimization'],
        ['Verification', '0.5s', '✅ Pass', 'All validations passed']
    ]
});
```

### Charts and Graphs

```javascript
// Bar chart
allure.addCustomWidget('Response Times', 'chart', {
    type: 'bar',
    data: {
        labels: ['Login', 'Dashboard', 'Profile', 'Logout'],
        values: [1200, 800, 1500, 400]
    }
});

// Line chart for trends
allure.addCustomWidget('Performance Trend', 'chart', {
    type: 'line',
    data: {
        labels: ['Run 1', 'Run 2', 'Run 3', 'Run 4', 'Run 5'],
        values: [1200, 1150, 1100, 1180, 1090]
    }
});

// Pie chart for distributions
allure.addCustomWidget('Error Distribution', 'chart', {
    type: 'pie',
    data: {
        labels: ['Timeout', 'Element Not Found', 'Network Error', 'Validation'],
        values: [45, 30, 15, 10]
    }
});
```

### Metrics Dashboards

```javascript
allure.addCustomWidget('Quality Metrics', 'metrics', {
    metrics: [
        { name: 'Test Coverage', value: '87%', trend: 'up' },
        { name: 'Pass Rate', value: '94%', trend: 'stable' },
        { name: 'Avg Duration', value: '2.3s', trend: 'down' },
        { name: 'Flaky Tests', value: '2', trend: 'down' }
    ]
});
```

## Report Configuration

### Global Configuration

```javascript
// config/allure.config.js
module.exports = {
    allureOptions: {
        outputFolder: 'allure-results',
        resultsDir: 'allure-results',
        
        // Environment info
        environmentInfo: {
            'Test Environment': process.env.ENV || 'dev',
            'Node Version': process.version,
            'Framework Version': '2.0.0'
        },
        
        // Custom categories
        categories: [
            {
                name: 'UI Tests',
                matchedStatuses: ['failed', 'broken'],
                messageRegex: '.*element.*not.*found.*'
            },
            {
                name: 'API Tests',
                matchedStatuses: ['failed'],
                messageRegex: '.*timeout.*|.*network.*'
            }
        ]
    }
};
```

### Test-Level Configuration

```javascript
test.beforeEach(async ({ allure }) => {
    // Set common metadata for all tests in suite
    allure.epic('E-commerce Platform');
    allure.addEnvironmentInfo('Test Suite', 'Shopping Cart');
    allure.addEnvironmentInfo('Start Time', new Date().toISOString());
});

test.afterEach(async ({ allure }, testInfo) => {
    // Add test duration
    allure.addEnvironmentInfo('Test Duration', `${testInfo.duration}ms`);
    
    // Add failure information if test failed
    if (testInfo.status !== 'passed') {
        allure.addEnvironmentInfo('Failure Reason', testInfo.error?.message || 'Unknown');
    }
});
```

## Best Practices

### 1. Consistent Naming Convention

```javascript
// ✅ Good - Clear hierarchy
allure.epic('E-commerce Platform');
allure.feature('User Authentication');
allure.story('Login with Valid Credentials');

// ❌ Bad - Inconsistent naming
allure.epic('ecommerce');
allure.feature('login stuff');
allure.story('test login');
```

### 2. Meaningful Step Names

```javascript
// ✅ Good - Descriptive steps
await allure.step('Enter valid user credentials', async () => {
    await page.fill('#email', 'user@example.com');
    await page.fill('#password', 'validPassword123');
});

await allure.step('Verify successful login redirect to dashboard', async () => {
    await page.waitForURL('**/dashboard');
    expect(await page.title()).toContain('Dashboard');
});

// ❌ Bad - Vague steps
await allure.step('Fill form', async () => {
    // ...
});

await allure.step('Check result', async () => {
    // ...
});
```

### 3. Rich Context Information

```javascript
// ✅ Good - Comprehensive context
allure.parameter('User Type', 'Premium');
allure.parameter('Test Data Set', 'UserProfiles_v2.json');
allure.parameter('Browser', 'Chrome 120');
allure.parameter('Viewport', '1920x1080');

allure.addEnvironmentInfo('API Version', 'v2.1');
allure.addEnvironmentInfo('Database', 'PostgreSQL 14');
allure.addEnvironmentInfo('Feature Flags', JSON.stringify(enabledFeatures));
```

### 4. Effective Use of Attachments

```javascript
// ✅ Good - Strategic attachments
await allure.step('Submit order form', async () => {
    // Attach form data before submission
    allure.attachment('Order Data', JSON.stringify(orderData, null, 2), 'application/json');
    
    await page.click('#submit-order');
    
    // Attach screenshot of result
    const screenshot = await page.screenshot();
    allure.attachment('Order Confirmation', screenshot, 'image/png');
    
    // Attach response data
    const response = await page.waitForResponse('**/api/orders');
    const responseData = await response.json();
    allure.attachment('API Response', JSON.stringify(responseData, null, 2), 'application/json');
});
```

### 5. Performance Integration

```javascript
// ✅ Good - Performance awareness
await allure.step('Load product catalog', async () => {
    const startTime = Date.now();
    
    await page.goto('/products');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    allure.parameter('Load Time', `${loadTime}ms`);
    
    if (loadTime > 3000) {
        allure.attachment('Performance Warning', 
            `Page loaded in ${loadTime}ms, exceeding 3s threshold`, 
            'text/plain');
    }
});
```

## Troubleshooting

### Common Issues

#### 1. Missing Allure Results
```bash
# Ensure tests generate results
ls allure-results/
# Should contain .json files

# If empty, check test execution
npm test -- --grep "@smoke" # Run specific tests
```

#### 2. Report Generation Fails
```bash
# Check Allure installation
npx allure --version

# Reinstall if needed
npm install -g allure-commandline

# Or use npx
npx allure generate allure-results --clean
```

#### 3. Missing Screenshots
```javascript
// Ensure screenshots are properly attached
const screenshot = await page.screenshot({ fullPage: true });
allure.attachment('Full Page', screenshot, 'image/png');

// Check screenshot size
console.log('Screenshot size:', screenshot.length);
```

#### 4. Environment Info Not Showing
```javascript
// Add environment info at test level, not globally
test('My test', async ({ allure }) => {
    allure.addEnvironmentInfo('Browser', 'Chrome');
    // Rest of test
});
```

### Performance Optimization

#### Large Reports
```javascript
// Limit attachment sizes
const screenshot = await page.screenshot({ 
    quality: 80, // For JPEG
    fullPage: false // Only viewport
});

// Compress JSON data
const compressedData = JSON.stringify(largeObject, (key, value) => {
    if (typeof value === 'string' && value.length > 1000) {
        return value.substring(0, 1000) + '... [truncated]';
    }
    return value;
});
```

#### Selective Attachments
```javascript
// Only attach on failures or specific conditions
if (testInfo.status !== 'passed' || process.env.DETAILED_LOGGING) {
    const screenshot = await page.screenshot();
    allure.attachment('Failure Screenshot', screenshot, 'image/png');
}
```

---

**Next Steps:**
- [📈 Custom Reports](./custom-reports.md) - Build your own reporters
- [📱 Notifications](./notifications.md) - Set up Slack/Teams alerts
- [📋 Test Insights](./test-insights.md) - Advanced analytics and metrics