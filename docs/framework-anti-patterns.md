# ❌ Framework Anti-Patterns to Avoid

## 🚫 Common Mistakes That Break Our Framework

### 1. **Creating Duplicate Utilities**

❌ **BAD:**
```javascript
// In page object
async waitForElementVisible(selector) {
    await this.page.waitForSelector(selector, { state: 'visible' });
}

async clickButton(selector) {
    await this.page.click(selector);
}
```

✅ **GOOD:**
```javascript
// Use existing utilities
await this.ui.waitForElement(selector);
await this.ui.clickElement(selector);
```

### 2. **Hardcoded Configuration**

❌ **BAD:**
```javascript
async navigateToHomePage() {
    await this.page.goto('http://automationexercise.com');
}
```

✅ **GOOD:**
```javascript
async navigateToHomePage() {
    await this.navigation.navigateTo(this.config.baseURL);
}
```

### 3. **Assertions in Page Objects**

❌ **BAD:**
```javascript
// In page object
async verifyProductAdded() {
    const message = await this.page.textContent('.success-message');
    expect(message).toContain('Product added');  // NO!
}
```

✅ **GOOD:**
```javascript
// In page object
async getSuccessMessage() {
    return await this.ui.getElementText(this.selectors.successMessage);
}

// In test
const message = await productsPage.getSuccessMessage();
expect(message).toContain('Product added');
```

### 4. **Not Using Test Steps**

❌ **BAD:**
```javascript
test('Add to cart', async ({ page }) => {
    await page.goto('/products');
    await page.click('.product:first-child .add-to-cart');
    await page.click('.continue-shopping');
    // No clear steps, hard to debug
});
```

✅ **GOOD:**
```javascript
test('Add to cart', async ({ page, allure }) => {
    await test.step('Navigate to products', async () => {
        await productsPage.navigateToProducts();
    });
    
    await test.step('Add first product to cart', async () => {
        await productsPage.addProductToCart(0);
    });
});
```

### 5. **Ignoring Existing Test Data**

✅ **GOOD:**
```javascript
// Use test data factory
const testUser = testData.factory.user.generate();

// Or use static data
const testUser = testData.static.users.getPersona('customer');
```

### 6. **Poor Error Handling**

❌ **BAD:**
```javascript
async clickAddToCart() {
    await this.page.click('.add-to-cart'); // Might fail silently
}
```

✅ **GOOD:**
```javascript
async clickAddToCart() {
    try {
        await this.ui.clickElement(this.selectors.addToCart);
    } catch (error) {
        throw new Error(`Failed to click add to cart: ${error.message}`);
    }
}
```

### 7. **Not Checking Feature Availability**

❌ **BAD:**
```javascript
test('Performance test', async ({ performance }) => {
    await performance.collectMetrics(); // Crashes if not enabled
});
```

✅ **GOOD:**
```javascript
test('Performance test', async ({ performance }) => {
    if (performance) {
        const metrics = await performance.collectMetrics();
        // Use metrics
    }
});
```

### 8. **Mixing Module Systems**

❌ **BAD:**
```javascript
// Using ES6 in CommonJS project
import { faker } from '@faker-js/faker';
export function generateUser() { }
```

✅ **GOOD:**
```javascript
// Use CommonJS consistently
const { faker } = require('@faker-js/faker');
module.exports = { generateUser };
```

### 9. **Bad Selector Practices**

❌ **BAD:**
```javascript
this.selectors = {
    submitBtn: 'body > div:nth-child(2) > form > button.btn.btn-primary'
};
```

✅ **GOOD:**
```javascript
this.selectors = {
    submitBtn: '[data-testid="submit-button"]',
    // or
    submitBtn: 'button[type="submit"]'
};
```

### 10. **Not Using Fixtures Properly**

❌ **BAD:**
```javascript
test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page); // Missing config!
});
```

✅ **GOOD:**
```javascript
test.beforeEach(async ({ page, config }) => {
    const homePage = new HomePage(page, config);
});
```

## 📋 Quick Reference: Do's and Don'ts

| ❌ Don't | ✅ Do |
|----------|-------|
| Create new wait methods | Use `this.ui.waitFor*` methods |
| Hardcode URLs | Use `config.baseURL` |
| Write assertions in page objects | Return data, assert in tests |
| Skip test.step() | Wrap each action in a step |
| Create test data manually | Use testData factory/static |
| Ignore errors | Add try-catch with context |
| Assume features exist | Check if fixture is available |
| Mix ES6/CommonJS | Use CommonJS consistently |
| Use fragile selectors | Use data-testid or semantic |
| Skip fixtures | Use all needed fixtures |

## 🔍 How to Check Your Code

Before committing, ask yourself:
1. Am I creating a method that might already exist?
2. Did I check existing page objects for similar functionality?
3. Am I following the patterns I see in other tests?
4. Did I use proper error handling?
5. Are my selectors stable and maintainable?

**When in doubt:** Look at existing tests in the same folder for patterns!