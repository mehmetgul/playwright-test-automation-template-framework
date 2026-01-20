# Test Creation Guide - Quick Reference

## 🎯 Test Creation Flowchart

<img src="test_creation_flow.png" alt="Test Creation Flow" width="600">

## 📋 Quick Checklist

### Before Writing Tests
- [ ] Understand the user story/requirement
- [ ] Identify test scenarios (positive, negative, edge cases)
- [ ] Check if page objects exist for your pages
- [ ] Determine what test data is needed
- [ ] Plan the test flow and assertions

### While Writing Tests
- [ ] Use appropriate fixtures (testData, allure, etc.)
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
| `page` | Playwright page object | `const homepage = new HomePage(page)` |
| `api` | API testing client | `await api.get('/users')` |
| `testData` | Test data access | `testData.factory.user.generate()` |
| `allure` | Enhanced reporting | `allure.setSeverity('critical')` |
| `performance` | Performance metrics | `await performance.collectMetrics()` |
| `networkMock` | Mock network calls | `await networkMock.mock('/api/*', data)` |
| `visualTesting` | Screenshot comparison | `await visualTesting.compareSnapshot()` |
| `accessibility` | A11y testing | `await accessibility.checkPage()` |

## 📝 Test Structure Template

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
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
            // Create page object
            const pageObject = new YourPageObject(page);
            
            // Actions
            await pageObject.clickButton();
            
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
const { BasePage } = require('@adp-marketplace/playwright-framework');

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
        await this.ui.fillInput(this.selectors.searchInput, query);
        await this.ui.clickElement(this.selectors.submitButton);
        await this.ui.waitForElement(this.selectors.resultsList);
    }
    
    async getResults() {
        // Return structured data
        return this.page.$$eval(this.selectors.resultsList + ' li', 
            items => items.map(item => item.textContent)
        );
    }
    
    async hasError() {
        return this.ui.elementExists(this.selectors.errorMessage);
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

## 🎯 Real-World Example: Complete Test Creation

Let's walk through creating a test from a real scenario:

**Scenario**: "As a user, I want to search for APIs by domain so I can find relevant services"

### Step 1: Analyze the Scenario

```
User Story: Search APIs by domain
Acceptance Criteria:
- User can enter search term in search box
- System shows relevant APIs filtered by domain
- Results show API name, domain, and description
- User can click on API to view details
- No results message when no APIs match

Test Scenarios:
✅ Positive: Search with valid domain
✅ Positive: Click on API result
✅ Negative: Search with non-existent domain
✅ Edge: Empty search
✅ Edge: Special characters in search
```

### Step 2: Check What Exists

```bash
# Check for existing page objects
find src/pageObjects -name "*search*" -o -name "*api*"

# Check for test data
find test-data -name "*search*" -o -name "*api*"

# Check existing tests
find tests -name "*search*" -o -name "*api*"
```

### Step 3: Create Page Object (if needed)

```javascript
// src/pageObjects/search/ApiSearchPage.js
const { BasePage } = require('@adp-marketplace/playwright-framework');

class ApiSearchPage extends BasePage {
    constructor(page) {
        super(page);
        
        this.selectors = {
            // Search components
            searchInput: '[data-testid="api-search-input"]',
            searchButton: '[data-testid="search-button"]',
            clearButton: '[data-testid="clear-search"]',
            
            // Results components
            resultsContainer: '[data-testid="search-results"]',
            resultItem: '.api-result-item',
            resultTitle: '.api-title',
            resultDomain: '.api-domain',
            resultDescription: '.api-description',
            
            // States
            loadingIndicator: '.search-loading',
            noResultsMessage: '[data-testid="no-results"]',
            errorMessage: '.search-error'
        };
    }
    
    // Navigation methods
    async navigateToSearch() {
        await this.navigation.navigateTo('/api-search');
        await this.ui.waitForPageLoad();
    }
    
    // Search actions
    async searchForApis(searchTerm) {
        await this.ui.fillInput(this.selectors.searchInput, searchTerm);
        await this.ui.clickElement(this.selectors.searchButton);
        await this.waitForSearchComplete();
    }
    
    async clearSearch() {
        await this.ui.clickElement(this.selectors.clearButton);
        await this.ui.waitForElement(this.selectors.searchInput);
    }
    
    // Wait conditions
    async waitForSearchComplete() {
        // Wait for loading to disappear
        await this.page.waitForFunction(() => 
            !document.querySelector('.search-loading')
        );
        
        // Wait for either results or no-results message
        await this.page.waitForFunction(() => 
            document.querySelector('[data-testid="search-results"]') || 
            document.querySelector('[data-testid="no-results"]')
        );
    }
    
    // Data extraction methods
    async getSearchResults() {
        const results = await this.page.$$(this.selectors.resultItem);
        
        return Promise.all(results.map(async (result) => ({
            title: await result.$eval(this.selectors.resultTitle, el => el.textContent.trim()),
            domain: await result.$eval(this.selectors.resultDomain, el => el.textContent.trim()),
            description: await result.$eval(this.selectors.resultDescription, el => el.textContent.trim())
        })));
    }
    
    async getResultCount() {
        const results = await this.page.$$(this.selectors.resultItem);
        return results.length;
    }
    
    async selectResultByIndex(index = 0) {
        const results = await this.page.$$(this.selectors.resultItem);
        if (results[index]) {
            await results[index].click();
            await this.waitForPageLoad();
        } else {
            throw new Error(`No result found at index ${index}`);
        }
    }
    
    async selectResultByTitle(title) {
        const result = await this.page.$(`${this.selectors.resultItem}:has-text("${title}")`);
        if (result) {
            await result.click();
            await this.waitForPageLoad();
        } else {
            throw new Error(`No result found with title: ${title}`);
        }
    }
    
    // Validation methods
    async hasResults() {
        return this.ui.elementExists(this.selectors.resultItem);
    }
    
    async hasNoResultsMessage() {
        return this.ui.elementExists(this.selectors.noResultsMessage);
    }
    
    async getNoResultsMessage() {
        return this.ui.getElementText(this.selectors.noResultsMessage);
    }
    
    async hasError() {
        return this.ui.elementExists(this.selectors.errorMessage);
    }
    
    async getErrorMessage() {
        return this.ui.getElementText(this.selectors.errorMessage);
    }
}

module.exports = { ApiSearchPage };
```

### Step 4: Create Test Data

```json
// test-data/search/api-search-data.json
{
  "validSearchTerms": {
    "domains": [
      "user-management",
      "payment",
      "notification",
      "analytics"
    ],
    "keywords": [
      "authentication",
      "billing",
      "email",
      "reporting"
    ]
  },
  "invalidSearchTerms": [
    "nonexistent-domain",
    "xyz123invalid",
    "!!!invalid!!!"
  ],
  "specialCharacterTests": [
    "user@domain",
    "api/v1",
    "test-api_v2",
    "api.service"
  ],
  "expectedResults": {
    "user-management": {
      "minResults": 3,
      "expectedApis": [
        "User Authentication API",
        "User Profile API",
        "User Permissions API"
      ]
    },
    "payment": {
      "minResults": 2,
      "expectedApis": [
        "Payment Gateway API",
        "Billing API"
      ]
    }
  }
}
```

### Step 5: Write the Complete Test

```javascript
// tests/ui/search/api-search.spec.js
const { test, expect, AllureEnhanced } = require('@adp-marketplace/playwright-framework');
const { ApiSearchPage } = require('../../../src/pageObjects/search/ApiSearchPage');

test.describe('API Search Functionality', () => {
    let apiSearchPage;
    let searchData;

    test.beforeEach(async ({ page, testData, allure }) => {
        // Set behavior hierarchy for Allure
        AllureEnhanced.addBehavior(
            'API Explorer',      // Epic
            'API Discovery',     // Feature
            'Search APIs'        // Story
        );
        
        // Initialize page object
        apiSearchPage = new ApiSearchPage(page);
        
        // Load test data
        searchData = testData.static.custom('search/api-search-data.json');
        
        // Navigate to search page
        await apiSearchPage.navigateToSearch();
    });

    test('@smoke @critical Search APIs by domain - Happy Path', async ({ 
        page, 
        testData,
        allure,
        performance,
        networkMock 
    }) => {
        // Test metadata
        allure.setSeverity('critical');
        allure.setOwner('Search Team', 'search-team@adp.com');
        allure.addTags('search', 'api-discovery', 'user-journey');
        allure.addLinks({
            issue: 'JIRA-1234',
            tms: 'TC-API-SEARCH-001',
            documentation: 'https://docs.adp.com/api-search'
        });

        const searchTerm = searchData.validSearchTerms.domains[0]; // 'user-management'
        const expectedData = searchData.expectedResults[searchTerm];

        await allure.step(`Search for APIs with domain: "${searchTerm}"`, async () => {
            // Add network monitoring if available
            if (networkMock) {
                // Optional: Mock slow responses to test loading states
                await networkMock.delay('**/api/search**', 1000);
            }

            await apiSearchPage.searchForApis(searchTerm);
            
            // Take screenshot of search results
            const screenshot = await page.screenshot();
            allure.attachment('Search Results', screenshot, 'image/png');
        }, {
            parameters: {
                searchTerm,
                expectedMinResults: expectedData.minResults
            }
        });

        await allure.step('Verify search results', async () => {
            // Check that we have results
            const hasResults = await apiSearchPage.hasResults();
            expect(hasResults).toBe(true);

            // Check result count
            const resultCount = await apiSearchPage.getResultCount();
            expect(resultCount).toBeGreaterThanOrEqual(expectedData.minResults);

            // Get actual results
            const results = await apiSearchPage.getSearchResults();
            allure.attachment('Search Results Data', JSON.stringify(results, null, 2), 'application/json');

            // Verify expected APIs are present
            const resultTitles = results.map(r => r.title);
            for (const expectedApi of expectedData.expectedApis) {
                expect(resultTitles).toContain(expectedApi);
            }

            // Verify all results contain search term or domain
            results.forEach(result => {
                const containsSearchTerm = 
                    result.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    result.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    result.description.toLowerCase().includes(searchTerm.toLowerCase());
                
                expect(containsSearchTerm).toBe(true);
            });
        });

        await allure.step('Select first API result', async () => {
            const results = await apiSearchPage.getSearchResults();
            const firstResult = results[0];
            
            await apiSearchPage.selectResultByIndex(0);
            
            // Verify navigation to API details
            const currentUrl = page.url();
            expect(currentUrl).toContain('/api/');
            
            // Add navigation evidence
            allure.attachment('Selected API', JSON.stringify(firstResult, null, 2), 'application/json');
        }, {
            parameters: {
                selectedApi: 'First search result'
            }
        });

        // Collect performance metrics
        if (performance) {
            await allure.step('Analyze search performance', async () => {
                const metrics = await performance.collectMetrics();
                
                // Assert on search performance
                expect(metrics.webVitals.LCP).toBeLessThan(3000); // Large Contentful Paint
                expect(metrics.webVitals.FCP).toBeLessThan(2000); // First Contentful Paint
            });
        }

        // Add test summary widget
        allure.addCustomWidget('Test Summary', 'table', {
            headers: ['Step', 'Result', 'Duration'],
            rows: [
                ['Search Execution', 'Success', '1.2s'],
                ['Results Validation', 'Passed', '0.3s'],
                ['API Selection', 'Success', '0.8s'],
                ['Performance Check', 'Within Limits', 'N/A']
            ]
        });
    });

    test('@regression Search with non-existent domain', async ({ page, allure }) => {
        allure.setSeverity('normal');
        allure.setOwner('QA Team', 'qa@adp.com');
        allure.addTags('search', 'negative-testing', 'error-handling');

        const invalidTerm = searchData.invalidSearchTerms[0];

        await allure.step(`Search for non-existent domain: "${invalidTerm}"`, async () => {
            await apiSearchPage.searchForApis(invalidTerm);
        });

        await allure.step('Verify no results handling', async () => {
            const hasResults = await apiSearchPage.hasResults();
            expect(hasResults).toBe(false);

            const hasNoResultsMessage = await apiSearchPage.hasNoResultsMessage();
            expect(hasNoResultsMessage).toBe(true);

            const message = await apiSearchPage.getNoResultsMessage();
            expect(message).toContain('No APIs found');
            
            // Take screenshot of empty state
            const screenshot = await page.screenshot();
            allure.attachment('No Results State', screenshot, 'image/png');
        });
    });

    test('@regression Search with special characters', async ({ page, allure }) => {
        allure.setSeverity('low');
        allure.setOwner('QA Team', 'qa@adp.com');
        allure.addTags('search', 'edge-cases', 'input-validation');

        for (const specialTerm of searchData.specialCharacterTests) {
            await allure.step(`Test search with special characters: "${specialTerm}"`, async () => {
                await apiSearchPage.searchForApis(specialTerm);
                
                // Verify no error occurred
                const hasError = await apiSearchPage.hasError();
                expect(hasError).toBe(false);
                
                // Clear search for next iteration
                await apiSearchPage.clearSearch();
            }, {
                parameters: { searchTerm: specialTerm }
            });
        }
    });

    test('@api Verify search API directly', async ({ api, testData, allure }) => {
        allure.setSeverity('normal');
        allure.addBehavior('API Explorer', 'Backend APIs', 'Search API validation');
        allure.setOwner('API Team', 'api@adp.com');

        const searchTerm = searchData.validSearchTerms.domains[0];

        await allure.step('Test search API endpoint', async () => {
            const startTime = Date.now();
            const response = await api.get(`/api/search?q=${encodeURIComponent(searchTerm)}`);
            const duration = Date.now() - startTime;

            // Add API details to report
            allure.addApiDetails(
                {
                    method: 'GET',
                    url: `/api/search?q=${encodeURIComponent(searchTerm)}`,
                    headers: { 'Accept': 'application/json' }
                },
                {
                    status: response.status,
                    statusText: response.statusText,
                    headers: Object.fromEntries(response.headers.entries()),
                    body: await response.json(),
                    duration
                }
            );

            expect(response.status).toBe(200);
            
            const searchResults = await response.json();
            expect(searchResults).toHaveProperty('results');
            expect(Array.isArray(searchResults.results)).toBe(true);
            expect(searchResults.results.length).toBeGreaterThan(0);
        });
    });

    // Performance test with multiple searches
    test('@performance Search performance under load', async ({ page, allure, performance }) => {
        test.skip(!performance, 'Performance monitoring not enabled');
        
        allure.setSeverity('normal');
        allure.addTags('performance', 'load-testing');

        const searchTerms = searchData.validSearchTerms.domains.slice(0, 3);
        const searchTimes = [];

        for (const term of searchTerms) {
            await allure.step(`Performance test: search for "${term}"`, async () => {
                const startTime = Date.now();
                await apiSearchPage.searchForApis(term);
                const searchTime = Date.now() - startTime;
                searchTimes.push(searchTime);

                // Assert individual search performance
                expect(searchTime).toBeLessThan(5000); // 5 second timeout
            });
        }

        await allure.step('Analyze overall performance', async () => {
            const avgSearchTime = searchTimes.reduce((a, b) => a + b, 0) / searchTimes.length;
            
            // Add performance widget
            allure.addCustomWidget('Search Performance', 'chart', {
                type: 'bar',
                data: {
                    labels: searchTerms,
                    values: searchTimes
                }
            });

            expect(avgSearchTime).toBeLessThan(3000); // Average should be under 3s
        });
    });

    test.afterEach(async ({ page }, testInfo) => {
        // Capture failure evidence
        if (testInfo.status !== 'passed') {
            const screenshot = await page.screenshot();
            await testInfo.attach('failure-screenshot', {
                body: screenshot,
                contentType: 'image/png'
            });
        }
    });
});
```

### Step 6: Run and Debug

```bash
# Run specific test file in headed mode
npx playwright test tests/ui/search/api-search.spec.js --headed --project=Chromium

# Run with debug mode
PWDEBUG=1 npx playwright test tests/ui/search/api-search.spec.js

# Run only smoke tests
npx playwright test --grep "@smoke"

# Generate and view reports
npm run allure:generate
npm run allure:open
```

## 🔍 Debugging Checklist

When tests fail, follow this systematic approach:

### 1. Check Basic Issues
- [ ] Element selectors are correct
- [ ] Page is fully loaded before actions
- [ ] Network requests are complete
- [ ] No JavaScript errors in console

### 2. Add Debug Information
```javascript
// Add debugging steps
await allure.step('Debug: Check page state', async () => {
    console.log('Current URL:', await page.url());
    console.log('Page title:', await page.title());
    
    // Check if element exists
    const searchInput = await page.$(selectors.searchInput);
    console.log('Search input exists:', !!searchInput);
    
    // Take debug screenshot
    const screenshot = await page.screenshot();
    allure.attachment('Debug Screenshot', screenshot, 'image/png');
});
```

### 3. Use Playwright Inspector
```javascript
// Add pause for manual inspection
await page.pause();
```

### 4. Check Network Activity
```javascript
// Monitor network requests
page.on('request', req => console.log('Request:', req.url()));
page.on('response', res => console.log('Response:', res.url(), res.status()));
```

## 💡 Best Practices for Maintainable Tests

### 1. Test Independence
```javascript
// ❌ Bad - Tests depend on each other
test('create user', async () => { /* creates user with ID 123 */ });
test('update user', async () => { /* assumes user 123 exists */ });

// ✅ Good - Each test is independent
test('create user', async ({ testData }) => {
    const user = testData.factory.user.generate();
    // Test logic...
    // Cleanup user after test
});

test('update user', async ({ testData }) => {
    const user = testData.factory.user.generate();
    // Create user first, then test update
});
```

### 2. Stable Selectors
```javascript
// ❌ Bad - Fragile selectors
'.btn.btn-primary.submit-button'
'div > div > button:nth-child(3)'

// ✅ Good - Stable, semantic selectors
'[data-testid="submit-button"]'
'button[type="submit"]'
'#user-form-submit'
```

### 3. Proper Wait Strategies
```javascript
// ❌ Bad - Hard waits
await page.waitForTimeout(5000);

// ✅ Good - Wait for specific conditions
await page.waitForSelector('[data-testid="results"]');
await page.waitForResponse('**/api/search**');
await page.waitForFunction(() => document.querySelectorAll('.result-item').length > 0);
```

### 4. Meaningful Test Data
```javascript
// ❌ Bad - Hardcoded, unclear data
const user = { email: 'test@test.com', name: 'Test User' };

// ✅ Good - Generated, contextual data
const user = testData.factory.user.build({
    role: 'admin',
    department: 'engineering',
    permissions: ['read', 'write']
});
```

### 5. Comprehensive Error Handling
```javascript
// ✅ Good - Handle different scenarios
try {
    await apiSearchPage.searchForApis(searchTerm);
    
    if (await apiSearchPage.hasError()) {
        const errorMessage = await apiSearchPage.getErrorMessage();
        throw new Error(`Search failed: ${errorMessage}`);
    }
    
    if (!(await apiSearchPage.hasResults())) {
        console.log('No results found for:', searchTerm);
        return;
    }
    
    // Continue with assertions...
    
} catch (error) {
    // Capture evidence
    const screenshot = await page.screenshot();
    allure.attachment('Error Screenshot', screenshot, 'image/png');
    throw error;
}
```

## 📋 Pre-commit Checklist

Before submitting your test:

- [ ] **Code Quality**
  - [ ] Follows existing code patterns
  - [ ] Uses framework utilities appropriately
  - [ ] Has meaningful variable and method names
  - [ ] Includes proper error handling

- [ ] **Test Quality**
  - [ ] Tests pass consistently (run 3+ times)
  - [ ] Appropriate tags are used
  - [ ] Test data is properly managed
  - [ ] Allure metadata is complete

- [ ] **Documentation**
  - [ ] Test purpose is clear from name and description
  - [ ] Complex logic is commented
  - [ ] Test data files are documented
  - [ ] Page objects are well-structured

- [ ] **Performance**
  - [ ] No unnecessary hard waits
  - [ ] Efficient selectors are used
  - [ ] Optional features are checked before use
  - [ ] Test doesn't take longer than necessary

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Allure Report Documentation](https://docs.qameta.io/allure/)
- Framework examples in `tests/examples/`
- Page object examples in `src/pageObjects/`
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Test Data Factory Documentation](./test-data/README.md)

## 🆘 Getting Help

1. **Check Documentation**: Start with this guide and the main README
2. **Review Examples**: Look at `tests/examples/` for similar patterns
3. **Debug Tools**: Use `page.pause()`, headed mode, and Playwright Inspector
4. **Team Support**: Ask in team channels with specific error details
5. **Create Issues**: For framework bugs or missing features

Remember: Good tests are **readable**, **reliable**, and **maintainable**. Take time to write them well!