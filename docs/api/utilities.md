# 🔧 Core Utilities API Reference

> Complete reference for all framework utility classes and functions

## Overview

The framework provides a comprehensive set of utility classes to handle common test automation tasks. All utilities are located in `packages/playwright-framework/src/utils/` and can be imported directly or accessed through page object base classes.

## Table of Contents

- [UI Interactions](#ui-interactions)
- [Navigation Utils](#navigation-utils)
- [Logger](#logger)
- [Config Loader](#config-loader)
- [Test Data Factory](#test-data-factory)
- [File Utils](#file-utils)
- [Retry Handler](#retry-handler)
- [Template Loader](#template-loader)
- [Performance Monitor](#performance-monitor)
- [Accessibility](#accessibility)
- [Visual Regression](#visual-regression)
- [Network Mock](#network-mock)
- [Error Classes](#error-classes)

## UI Interactions

**File**: `ui-interactions.js`  
**Purpose**: Provides enhanced UI interaction methods with built-in waiting and error handling.

### Class: UIInteractions

#### Constructor
```javascript
new UIInteractions(page, options = {})
```

**Parameters:**
- `page` (Page): Playwright page object
- `options` (Object): Configuration options
  - `timeout` (number): Default timeout in milliseconds (default: 30000)
  - `retries` (number): Number of retry attempts (default: 3)

#### Methods

### 🔸 `clickElement(selector, options)`
> **Clicks an element with smart waiting and retry logic**

```javascript
await this.ui.clickElement('#submit-button');
await this.ui.clickElement('.menu-item', { timeout: 5000 });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector or element handle |
| `options` | `Object` | Click options |
| `options.timeout` | `number` | Override default timeout |
| `options.force` | `boolean` | Force click even if element is not visible |
| `options.retries` | `number` | Override default retry count |

**Returns:** `Promise<void>`  
**Throws:** `UIInteractionError` if element cannot be clicked after retries

---

### 🔸 `fillInput(selector, value, options)`
> **Fills an input field with automatic clearing and validation**

```javascript
await this.ui.fillInput('#email', 'user@example.com');
await this.ui.fillInput('[data-testid="password"]', 'secret', { clear: true });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector for input element |
| `value` | `string` | Text to fill |
| `options` | `Object` | Fill options |
| `options.clear` | `boolean` | Clear field before filling (default: true) |
| `options.validate` | `boolean` | Validate the filled value (default: true) |
| `options.timeout` | `number` | Override default timeout |

**Returns:** `Promise<void>`

---

### 🔸 `waitForElement(selector, options)`
> **Waits for element to be visible and interactable**

```javascript
await this.ui.waitForElement('.loading-spinner', { state: 'hidden' });
await this.ui.waitForElement('#result', { timeout: 10000 });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector |
| `options` | `Object` | Wait options |
| `options.state` | `string` | Element state ('visible', 'hidden', 'attached', 'detached') |
| `options.timeout` | `number` | Maximum wait time |

**Returns:** `Promise<ElementHandle>`

---

### 🔸 `getElementText(selector, options)`
> **Gets text content from an element with automatic waiting**

```javascript
const title = await this.ui.getElementText('h1');
const price = await this.ui.getElementText('.price', { trim: true });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector |
| `options` | `Object` | Text options |
| `options.trim` | `boolean` | Trim whitespace (default: true) |
| `options.timeout` | `number` | Override default timeout |

**Returns:** `Promise<string>`

---

### 🔸 `selectOption(selector, value, options)`
> **Selects option from dropdown/select element**

```javascript
await this.ui.selectOption('#country', 'US');
await this.ui.selectOption('select[name="size"]', { label: 'Large' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector for select element |
| `value` | `string\|Object` | Option value or options object |
| `options` | `Object` | Selection options |

**Returns:** `Promise<void>`

---

### 🔸 `uploadFile(selector, filePath)`
> **Uploads file to file input element**

```javascript
await this.ui.uploadFile('#file-upload', './test-data/sample.pdf');
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector for file input |
| `filePath` | `string` | Path to file to upload |

**Returns:** `Promise<void>`

---

### 🔸 `elementExists(selector, options)`
> **Checks if element exists without throwing errors**

```javascript
const hasError = await this.ui.elementExists('.error-message');
if (hasError) {
    // Handle error case
}
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `selector` | `string` | CSS selector |
| `options` | `Object` | Check options |
| `options.timeout` | `number` | Maximum wait time (default: 5000) |

**Returns:** `Promise<boolean>`

---

### 🔸 `waitForPageLoad(options)`
> **Waits for page to be fully loaded**

```javascript
await this.ui.waitForPageLoad();
await this.ui.waitForPageLoad({ waitUntil: 'networkidle' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `Object` | Load options |
| `options.waitUntil` | `string` | Wait condition ('load', 'domcontentloaded', 'networkidle') |
| `options.timeout` | `number` | Maximum wait time |

**Returns:** `Promise<void>`

### Example Usage

```javascript
const { UIInteractions } = require('@adp-marketplace/playwright-framework');

class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.ui = new UIInteractions(page, { timeout: 15000 });
        
        this.selectors = {
            emailInput: '#email',
            passwordInput: '#password',
            loginButton: '[data-testid="login-submit"]',
            errorMessage: '.error-alert'
        };
    }
    
    async login(email, password) {
        await this.ui.fillInput(this.selectors.emailInput, email);
        await this.ui.fillInput(this.selectors.passwordInput, password);
        await this.ui.clickElement(this.selectors.loginButton);
        await this.ui.waitForPageLoad();
    }
    
    async getErrorMessage() {
        if (await this.ui.elementExists(this.selectors.errorMessage)) {
            return await this.ui.getElementText(this.selectors.errorMessage);
        }
        return null;
    }
}
```

## Navigation Utils

**File**: `navigation-utils.js`  
**Purpose**: Handles page navigation with retry logic and error handling.

### Class: NavigationUtils

#### Constructor
```javascript
new NavigationUtils(page, options = {})
```

#### Methods

### 🔸 `navigateTo(url, options)`
> **Navigates to URL with retry logic and validation**

```javascript
await this.navigation.navigateTo('https://example.com');
await this.navigation.navigateTo('/dashboard', { baseURL: 'https://app.com' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `url` | `string` | URL to navigate to (absolute or relative) |
| `options` | `Object` | Navigation options |
| `options.baseURL` | `string` | Base URL for relative paths |
| `options.waitUntil` | `string` | Wait condition |
| `options.timeout` | `number` | Navigation timeout |
| `options.retries` | `number` | Retry attempts |

**Returns:** `Promise<Response>`

---

### 🔸 `goBack(options)`
> **Navigates back in browser history**

```javascript
await this.navigation.goBack();
```

**Returns:** `Promise<void>`

---

### 🔸 `goForward(options)`
> **Navigates forward in browser history**

```javascript
await this.navigation.goForward();
```

**Returns:** `Promise<void>`

---

### 🔸 `reload(options)`
> **Reloads the current page**

```javascript
await this.navigation.reload({ waitUntil: 'networkidle' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `Object` | Reload options |
| `options.waitUntil` | `string` | Wait condition |

**Returns:** `Promise<void>`

## Logger

**File**: `logger.js`  
**Purpose**: Centralized logging with Winston, supporting multiple levels and formats.

### Usage

```javascript
const { logger } = require('@adp-marketplace/playwright-framework');

// Different log levels
logger.info('User logged in successfully');
logger.warn('Retrying failed request');
logger.error('Test failed with timeout', { url: page.url(), selector: '#button' });
logger.debug('Element state', { visible: true, enabled: false });

// Structured logging
logger.info('API Response', {
    method: 'POST',
    url: '/api/users',
    status: 201,
    duration: 1200
});
```

### Methods

### 🔸 `info(message, meta)`
> **Logs informational messages**

```javascript
logger.info('User logged in successfully', { userId: user.id });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `message` | `string` | Log message |
| `meta` | `Object` | Additional context data |

**Returns:** `void`

---

### 🔸 `warn(message, meta)`
> **Logs warning messages**

```javascript
logger.warn('Retrying failed request', { attempt: 2, url: '/api/users' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `message` | `string` | Warning message |
| `meta` | `Object` | Additional context data |

**Returns:** `void`

---

### 🔸 `error(message, meta)`
> **Logs error messages**

```javascript
logger.error('Test failed with timeout', { url: page.url(), selector: '#button' });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `message` | `string` | Error message |
| `meta` | `Object` | Additional context data |

**Returns:** `void`

---

### 🔸 `debug(message, meta)`
> **Logs debug messages (only in debug mode)**

```javascript
logger.debug('Element state', { visible: true, enabled: false });
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `message` | `string` | Debug message |
| `meta` | `Object` | Additional context data |

**Returns:** `void`

## Config Loader

**File**: `config-loader.js`  
**Purpose**: Loads and validates environment-specific configuration.

### Usage

```javascript
const { loadConfig } = require('@adp-marketplace/playwright-framework');

const config = loadConfig();
console.log(config.baseURL); // Environment-specific base URL
console.log(config.timeout); // Default timeout settings
```

### 🔸 `loadConfig()`
> **Loads configuration based on ENV environment variable**

```javascript
const config = loadConfig();
console.log(config.baseURL); // Environment-specific base URL
console.log(config.timeout); // Default timeout settings
```

**Returns:** `Object` - Configuration object with:
- `baseURL` (string): Application base URL
- `timeout` (number): Default timeout
- `apiKey` (string): API key from environment
- `apiSecret` (string): API secret from environment
- Custom configuration from environment JSON file

## Test Data Factory

**File**: `test-data-factory.js`  
**Purpose**: Generates realistic test data using Faker.js.

### Usage

```javascript
const { testDataFactory } = require('@adp-marketplace/playwright-framework');

// Generate user data
const user = testDataFactory.user.generate();
const adminUser = testDataFactory.user.build({ role: 'admin' });

// Generate product data
const product = testDataFactory.product.generate();
const expensiveProduct = testDataFactory.product.build({ 
    price: { min: 1000, max: 5000 } 
});

// Generate order data
const order = testDataFactory.order.generate();
```

### Available Generators

### 🔸 `user.generate(options)`
> **Generates random user data**

```javascript
const user = testDataFactory.user.generate();
// Returns: { id, firstName, lastName, email, password, phone, address, ... }

const customUser = testDataFactory.user.build({
    role: 'admin',
    department: 'engineering',
    isActive: true
});
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `Object` | Generation options (optional) |
| `options.role` | `string` | User role |
| `options.department` | `string` | User department |
| `options.isActive` | `boolean` | User active status |

**Returns:** `Object` - User data with id, firstName, lastName, email, password, phone, address

---

### 🔸 `product.generate(options)`
> **Generates random product data**

```javascript
const product = testDataFactory.product.generate();
// Returns: { id, name, description, price, category, stock, ... }

const expensiveProduct = testDataFactory.product.build({ 
    price: { min: 1000, max: 5000 } 
});
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `Object` | Generation options (optional) |
| `options.price` | `Object` | Price range with min/max |
| `options.category` | `string` | Product category |

**Returns:** `Object` - Product data with id, name, description, price, category, stock

---

### 🔸 `order.generate(options)`
> **Generates random order data**

```javascript
const order = testDataFactory.order.generate();
// Returns: { id, customerId, items[], total, status, ... }
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `options` | `Object` | Generation options (optional) |
| `options.itemCount` | `number` | Number of items in order |
| `options.status` | `string` | Order status |

**Returns:** `Object` - Order data with id, customerId, items[], total, status

## File Utils

**File**: `file-utils.js`  
**Purpose**: File system operations for test automation.

### Functions

### 🔸 `ensureDirectoryExists(dirPath)`
> **Creates directory if it doesn't exist**

```javascript
const { ensureDirectoryExists } = require('@adp-marketplace/playwright-framework');
await ensureDirectoryExists('./test-results/screenshots');
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `dirPath` | `string` | Directory path to create |

**Returns:** `Promise<void>`

---

### 🔸 `readJsonFile(filePath)`
> **Reads and parses JSON file**

```javascript
const data = await readJsonFile('./test-data/users.json');
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `filePath` | `string` | Path to JSON file |

**Returns:** `Promise<Object>` - Parsed JSON data

---

### 🔸 `writeJsonFile(filePath, data)`
> **Writes data to JSON file**

```javascript
await writeJsonFile('./results/metrics.json', testMetrics);
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `filePath` | `string` | Path to output file |
| `data` | `Object` | Data to write |

**Returns:** `Promise<void>`

---

### 🔸 `deleteFile(filePath)`
> **Safely deletes file if it exists**

```javascript
await deleteFile('./temp/old-report.html');
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `filePath` | `string` | Path to file to delete |

**Returns:** `Promise<void>`

## Retry Handler

**File**: `retry-handler.js`  
**Purpose**: Configurable retry logic for operations.

### Class: RetryHandler

#### Constructor
```javascript
new RetryHandler(options)
```

**Parameters:**
- `options` (Object): Retry configuration
  - `maxAttempts` (number): Maximum retry attempts (default: 3)
  - `delay` (number): Delay between attempts in ms (default: 1000)
  - `backoff` (string): Backoff strategy ('linear', 'exponential') (default: 'linear')

#### Methods

### 🔸 `execute(operation, description)`
> **Executes operation with retry logic**

```javascript
const retryHandler = new RetryHandler({
    maxAttempts: 3,
    delay: 1000,
    backoff: 'exponential'
});

await retryHandler.execute(async () => {
    // Operation that might fail
    await page.click('#sometimes-missing-button');
}, 'clicking submit button');
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `operation` | `Function` | Async function to execute |
| `description` | `string` | Operation description for logging |

**Returns:** `Promise<any>` - Result of successful operation
**Throws:** `Error` if all retry attempts fail

## Performance Monitor

**File**: `performance-monitor.js`  
**Purpose**: Monitors and analyzes web performance metrics.

### Class: PerformanceMonitor

**File**: `performance-monitor.js`  
**Purpose**: Monitors and analyzes web performance metrics including Core Web Vitals.

Detailed documentation available in [Performance Testing Guide](../performance.md).

#### Constructor
```javascript
new PerformanceMonitor(page, options = {})
```

**Parameters:**
- `page` (Page): Playwright page object
- `options` (Object): Monitoring options

#### Methods

### 🔸 `collectMetrics()`
> **Collects current performance metrics**

```javascript
const monitor = new PerformanceMonitor(page);
const metrics = await monitor.collectMetrics();
console.log('LCP:', metrics.webVitals.LCP);
```

**Returns:** `Promise<Object>` - Performance metrics including webVitals and resources

---

### 🔸 `generateReport(name)`
> **Generates HTML performance report**

```javascript
const reportPath = await monitor.generateReport('homepage-performance');
console.log('Report saved to:', reportPath);
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | `string` | Report name/identifier |

**Returns:** `Promise<string>` - Path to generated report

## Error Classes

**File**: `errors.js`  
**Purpose**: Custom error types for better error handling.

### Error Types

```javascript
const { 
    UIInteractionError, 
    NavigationError, 
    ConfigurationError,
    TestDataError 
} = require('@adp-marketplace/playwright-framework');
```

### 🔸 `UIInteractionError`
> **Thrown when UI interactions fail**

```javascript
try {
    await this.ui.clickElement('#submit');
} catch (error) {
    throw new UIInteractionError(
        `Failed to submit form: ${error.message}`,
        { selector: '#submit', url: await page.url() }
    );
}
```

**Use Cases:** Element not found, click failures, input validation errors

---

### 🔸 `NavigationError`
> **Thrown when navigation operations fail**

```javascript
try {
    await this.navigation.navigateTo('/dashboard');
} catch (error) {
    throw new NavigationError(
        `Failed to navigate: ${error.message}`,
        { url: '/dashboard', timeout: 30000 }
    );
}
```

**Use Cases:** Page load failures, timeout errors, network issues

---

### 🔸 `ConfigurationError`
> **Thrown when configuration is invalid**

```javascript
if (!config.baseURL) {
    throw new ConfigurationError(
        'Base URL is required',
        { environment: process.env.ENV }
    );
}
```

**Use Cases:** Missing config values, invalid settings, environment errors

---

### 🔸 `TestDataError`
> **Thrown when test data operations fail**

```javascript
try {
    const userData = await testDataFactory.user.generate();
} catch (error) {
    throw new TestDataError(
        `Failed to generate test data: ${error.message}`,
        { generator: 'user', options: userOptions }
    );
}
```

**Use Cases:** Data generation failures, file read errors, validation issues

---

## Best Practices

### 1. Always Use Framework Utilities
```javascript
// ✅ Good
await this.ui.clickElement('#button');

// ❌ Bad
await page.click('#button');
```

### 2. Handle Errors Appropriately
```javascript
// ✅ Good
try {
    await this.ui.fillInput('#email', email);
} catch (error) {
    throw new UIInteractionError(
        `Failed to enter email: ${error.message}`,
        { email, selector: '#email' }
    );
}
```

### 3. Use Structured Logging
```javascript
// ✅ Good
logger.info('User created', { userId: user.id, email: user.email });

// ❌ Bad
console.log('User created: ' + user.id);
```

### 4. Configure Timeouts Appropriately
```javascript
// ✅ Good - different timeouts for different operations
await this.ui.clickElement('#quick-button', { timeout: 5000 });
await this.ui.waitForElement('#slow-loader', { timeout: 30000 });
```

---

**Next Steps:**
- [📄 Page Objects API](./page-objects.md) - Learn about base page object classes
- [🧪 Fixtures](./fixtures.md) - Explore available test fixtures
- [🌐 API Client](./api-client.md) - HTTP client documentation