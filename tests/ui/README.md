# 🎭 UI Test Organization Guide

> Guidelines for organizing UI tests by business capability and naming conventions

## Directory Structure by Business Capability

### `/authentication/`
**Purpose:** User login, registration, password management  
**Naming Convention:** `[capability].spec.js` for single page, `[capability]Flow.spec.js` for multi-page

**Examples:**
- `login.spec.js` → LoginPage only
- `registration.spec.js` → RegistrationPage only  
- `passwordResetFlow.spec.js` → LoginPage + EmailPage + ResetPage

### `/ecommerce/`
**Purpose:** Product browsing, search, shopping cart, checkout  
**Naming Convention:** Same as above

**Examples:**
- `productBrowsing.spec.js` → ProductsPage only
- `productSearchFlow.spec.js` → HomePage + ProductsPage ✅ (current)
- `checkoutFlow.spec.js` → CartPage + CheckoutPage + PaymentPage

### `/account/`
**Purpose:** User profile, settings, preferences management  
**Naming Convention:** Same as above

**Examples:**
- `profileManagement.spec.js` → ProfilePage only
- `settingsUpdate.spec.js` → SettingsPage only
- `accountSetupFlow.spec.js` → ProfilePage + SettingsPage + PreferencesPage

### `/journeys/`
**Purpose:** Complex end-to-end user journeys spanning multiple capabilities  
**Naming Convention:** `[userPersona][Journey]Journey.spec.js`

**Examples:**
- `guestUserPurchaseJourney.spec.js` → HomePage + ProductsPage + CartPage + CheckoutPage
- `newUserOnboardingJourney.spec.js` → HomePage + RegistrationPage + ProfilePage + SettingsPage

## File Naming Best Practices

### ✅ Good Names
- `productSearch.spec.js` - Clear single capability
- `productSearchFlow.spec.js` - Clear multi-page flow
- `userRegistrationFlow.spec.js` - Descriptive journey
- `loginValidation.spec.js` - Specific test focus

### ❌ Avoid
- `homePage.spec.js` - Too generic
- `test1.spec.js` - Not descriptive
- `complex.spec.js` - Vague purpose

## Documentation Template

Always include this header in test files:

```javascript
/**
 * [Capability]: [Specific Feature/Flow]
 * 
 * Business Capability: [What business function this tests]
 * Pages Used: [PageObject1, PageObject2, ...]
 * User Journey: [Step1 → Step2 → Step3]
 * 
 * Test Case: [Brief description]
 */
```

## Guidelines

1. **Single Page Tests:** Use capability folder + simple name
2. **Multi-Page Flows:** Add "Flow" suffix and list all pages used
3. **Complex Journeys:** Use `/journeys/` folder for cross-capability tests
4. **Clear Documentation:** Always document which page objects are used
5. **Consistent Naming:** Follow the established patterns for easy navigation

## Test Tags

Use consistent tags for test categorization:

```javascript
test('@smoke @ecommerce Product search basic functionality', async ({ ... }) => {
    // Test implementation
});
```

### Available Tags:
- `@smoke` - Critical functionality (fast execution)
- `@regression` - Comprehensive test coverage
- `@api` - API-focused tests
- `@visual` - Visual regression tests
- `@a11y` - Accessibility tests
- `@[capability]` - Business capability (e.g., @ecommerce, @authentication)

## Running Tests

```bash
# Run all UI tests
npm test

# Run by capability
npm test -- tests/ui/ecommerce/

# Run by tag
npm run smoke-test     # Smoke tests only
npm run regression-test # Regression tests

# Run specific test file
npm test -- tests/ui/ecommerce/productSearchFlow.spec.js
```

## Further Documentation

For comprehensive test development guidance:

- 📚 [**Complete Framework Documentation**](../../docs/README.md)
- ⚡ [**Quick Start Guide**](../../docs/quick-start.md) - Get running in 5 minutes
- 📝 [**Test Creation Guide**](../../docs/test-creation-guide.md) - Detailed implementation examples
- 📋 [**Universal Checklist**](../../docs/universal-test-development-checklist.md) - Step-by-step process
- 🖥️ [**CLI Reference**](../../docs/cli-reference.md) - All available commands
- 🔧 [**API Reference**](../../docs/api/utilities.md) - Framework utilities
- 🧪 [**Fixtures Guide**](../../docs/api/fixtures.md) - Test fixtures documentation

## Best Practices

- ✅ Follow the [Universal Test Development Checklist](../../docs/universal-test-development-checklist.md)
- ✅ Avoid [Framework Anti-Patterns](../../docs/framework-anti-patterns.md)
- ✅ Use appropriate page object patterns
- ✅ Include proper error handling and logging
- ✅ Add performance monitoring for critical flows