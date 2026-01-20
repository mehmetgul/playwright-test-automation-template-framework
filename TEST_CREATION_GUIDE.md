# Test Creation Guide - Quick Reference

## 🎯 Test Creation Flowchart

```
┌─────────────────────────┐
│  1. Analyze Scenario    │
│  - User story           │
│  - Acceptance criteria  │
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│  2. Check Existing      │
│  - Page Objects exist?  │
│  - Test data exists?    │
│  - Utils available?     │
└───────────┬─────────────┘
            │
      ┌─────┴─────┐
      │ Missing?  │
      └─────┬─────┘
            │ Yes
┌───────────▼─────────────┐
│  3. Create Components   │
│  - Page Objects         │
│  - Test Data files      │
│  - Helper utilities     │
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│  4. Write Test Case     │
│  - Use fixtures         │
│  - Add Allure metadata  │
│  - Implement steps      │
│  - Add assertions       │
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│  5. Debug & Refine      │
│  - Run in headed mode   │
│  - Check reports        │
│  - Fix issues           │
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│  6. Finalize            │
│  - Add to test suite    │
│  - Document             │
│  - Configure CI/CD      │
└─────────────────────────┘
```

## 📋 Quick Checklist

### Before Writing Tests
- [ ] Understand the user story/requirement
- [ ] Identify test scenarios (positive, negative, edge cases)
- [ ] Check if page objects exist for your pages
- [ ] Determine what test data is needed
- [ ] Plan the test flow and assertions

### While Writing Tests
- [ ] Use appropriate fixtures (basePage, testData, allure, etc.)
- [ ] Add meaningful test tags (@smoke, @regression, etc.)
- [ ] Set Allure metadata (severity, owner, behavior)
- [ ] Break complex flows into Allure steps
- [ ] Take screenshots at important points
- [ ] Add proper assertions
- [ ] Handle errors gracefully

### After Writing Tests
- [ ] Run test multiple times to ensure stability
- [ ] Generate and review Allure reports
- [ ] Check performance metrics (if applicable)
- [ ] Add test to appropriate test suites
- [ ] Update documentation if needed

## 🛠️ Available Fixtures Reference

| Fixture | Purpose | Example Usage |
|---------|---------|---------------|
| `page` | Playwright page object | `await page.goto('/')` |
| `basePage` | Common page operations | `await basePage.waitForElement('#id')` |
| `navigationPage` | Navigation helpers | `await navigationPage.navigateTo('/api')` |
| `api` | API testing client | `await api.get('/users')` |
| `testData` | Test data access | `testData.factory.user.generate()` |
| `allure` | Enhanced reporting | `allure.setSeverity('critical')` |
| `performance` | Performance metrics | `await performance.collectMetrics()` |
| `networkMock` | Mock network calls | `await networkMock.mock('/api/*', data)` |
| `visualTesting` | Screenshot comparison | `await visualTesting.compareSnapshot()` |
| `accessibility` | A11y testing | `await accessibility.checkPage()` |

## 📝 Test Structure Template

```javascript
const { test, expect, AllureEnhanced } = require('@your-company/playwright-framework');
const { YourPageObject } = require('../pageObjects/YourPageObject');

test.describe('Feature Name', () => {
    // Setup that runs before each test
    test.beforeEach(async ({ page, allure }) => {
        // Set common metadata
        AllureEnhanced.addBehavior('Epic', 'Feature', 'Story');
        // Common navigation
        await page.goto('/');
    });

    test('@tag1 @tag2 Test name', async ({ 
        page, 
        basePage,
        testData,
        allure,
        // ... other fixtures
    }) => {
        // 1. Test metadata
        allure.setSeverity('critical');
        allure.setOwner('Team Name', 'team@company.com');
        
        // 2. Test data
        const data = testData.static.custom('path/to/data.json');
        const dynamicData = testData.factory.user.generate();
        
        // 3. Test steps with Allure
        await allure.step('Step description', async () => {
            // Actions
            await basePage.clickElement('#button');
            
            // Assertions
            expect(something).toBe(expected);
        });
        
        // 4. Capture evidence
        const screenshot = await page.screenshot();
        allure.attachment('Evidence', screenshot, 'image/png');
    });

    // Cleanup that runs after each test
    test.afterEach(async ({ page }, testInfo) => {
        if (testInfo.status !== 'passed') {
            // Handle failures
        }
    });
});
```

## 🎨 Page Object Template

```javascript
const { BasePage } = require('@your-company/playwright-framework');

class YourPageObject extends BasePage {
    constructor(page) {
        super(page);
        
        // Define selectors as object for easy maintenance
        this.selectors = {
            searchInput: '#search',
            submitButton: '[type="submit"]',
            resultsList: '.results',
            errorMessage: '.error'
        };
    }
    
    // Page-specific methods
    async search(query) {
        await this.fillInput(this.selectors.searchInput, query);
        await this.clickElement(this.selectors.submitButton);
        await this.waitForElement(this.selectors.resultsList);
    }
    
    async getResults() {
        // Return structured data
        return this.page.$$eval(this.selectors.resultsList + ' li', 
            items => items.map(item => item.textContent)
        );
    }
    
    async hasError() {
        return this.elementExists(this.selectors.errorMessage);
    }
}

module.exports = { YourPageObject };
```

## 🔧 Common Utilities Usage

### Using Test Data Factory
```javascript
// Generate random user
const user = testData.factory.user.generate();

// Build user with specific attributes
const adminUser = testData.factory.user.build({
    role: 'admin',
    permissions: ['read', 'write', 'delete']
});

// Generate other data types
const product = testData.factory.product.generate();
const orderId = testData.factory.datatype.uuid();
const futureDate = testData.factory.date.future();
```

### Using Network Mocking
```javascript
// Mock API response
await networkMock.mock('**/api/users', {
    status: 200,
    body: [{ id: 1, name: 'Test User' }]
});

// Delay requests to test loading states
await networkMock.delay('**/api/slow', 3000);

// Simulate network failure
await networkMock.simulateFailure('**/api/error', 'failed');
```

### Using Performance Monitoring
```javascript
// Collect metrics automatically
if (performance) {
    const metrics = await performance.collectMetrics();
    // Metrics are automatically added to Allure!
    
    // Optional: Assert on metrics
    expect(metrics.webVitals.LCP).toBeLessThan(2500);
}
```

## 📊 Test Tags Strategy

| Tag | When to Use | Example |
|-----|-------------|---------|
| `@smoke` | Critical user journeys | Login, checkout |
| `@regression` | Full test coverage | All features |
| `@e2e` | End-to-end flows | Complete workflows |
| `@api` | API-only tests | Backend validation |
| `@visual` | Visual regression | UI screenshots |
| `@a11y` | Accessibility | WCAG compliance |
| `@critical` | Business critical | Payment, auth |
| `@slow` | Long-running tests | Data processing |
| `@flaky` | Unstable tests | For investigation |

## 🚀 Pro Tips

1. **Start Simple**: Begin with basic assertions, then add complexity
2. **Use Fixtures**: Don't reinvent the wheel - use provided utilities
3. **Think Reusability**: Create page objects and utilities for repeated patterns
4. **Add Context**: Use Allure features to make reports informative
5. **Handle Waits**: Use proper wait conditions, avoid hard waits
6. **Test Data**: Use factory for unique data, static files for reference data
7. **Clean Up**: Track generated data for cleanup after tests
8. **Debug Smart**: Use `page.pause()` and headed mode for debugging
9. **Performance**: Always check if optional features are enabled before using
10. **Documentation**: Comment complex logic and add JSDoc to utilities

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Allure Report Documentation](https://docs.qameta.io/allure/)
- Framework examples in `tests/examples/`
- Page object examples in `src/pageObjects/`