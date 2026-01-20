# 🚀 Universal Test Development Checklist

> A framework-agnostic checklist for developing high-quality automated tests

## 📋 Pre-Development Phase

### 1. **Requirements Analysis** ⏱️ 10-15 mins
- [ ] **Understand the Feature**
  - [ ] Read user story/requirements
  - [ ] Identify acceptance criteria
  - [ ] Note edge cases and negative scenarios
  - [ ] Clarify ambiguities with stakeholders

- [ ] **Define Test Scenarios**
  - [ ] Happy path (primary flow)
  - [ ] Alternative paths
  - [ ] Error scenarios
  - [ ] Boundary conditions
  - [ ] Data variations

### 2. **Discovery & Research** ⏱️ 15-20 mins
- [ ] **Check Existing Coverage**
  ```bash
  # Search for similar tests
  grep -r "feature_name" tests/
  grep -r "functionality" tests/
  ```

- [ ] **Identify Reusable Components**
  - [ ] Existing page objects/components
  - [ ] Utility functions
  - [ ] Test data sets
  - [ ] Common workflows

- [ ] **Technical Analysis**
  - [ ] Required test data
  - [ ] External dependencies (APIs, databases)
  - [ ] Environment requirements
  - [ ] Performance considerations

## 🏗️ Development Phase

### 3. **Page Object Development** ⏱️ 30-45 mins
- [ ] **Structure Planning**
  ```
  ✓ One page object per logical page/component
  ✓ Inherit from base classes
  ✓ Group related functionality
  ```

- [ ] **Implementation Standards**
  - [ ] **Selectors Organization**
    ```javascript
    this.selectors = {
        // Group by sections
        header: {
            logo: '[data-testid="logo"]',
            menu: '[data-testid="main-menu"]'
        },
        form: {
            emailInput: '#email',
            submitButton: 'button[type="submit"]'
        }
    };
    ```

  - [ ] **Method Naming Convention**
    ```javascript
    // Actions: verb + noun
    clickLoginButton()
    fillContactForm()
    selectProductCategory()
    
    // Getters: get + noun
    getErrorMessage()
    getCartItemCount()
    
    // Validators: is/has + state
    isLoggedIn()
    hasErrors()
    ```

  - [ ] **No Test Logic**
    ```javascript
    // ❌ Wrong
    async verifyLogin() {
        expect(await this.isLoggedIn()).toBe(true);
    }
    
    // ✅ Right
    async isLoggedIn() {
        return await this.ui.elementExists(this.selectors.userMenu);
    }
    ```

### 4. **Test Implementation** ⏱️ 45-60 mins

- [ ] **Test Structure Setup**
  ```javascript
  test.describe('Feature: [Feature Name]', () => {
      // Declare all variables at describe level
      let pageOne, pageTwo;
      let testData;
      
      test.beforeEach(async ({ page, ...fixtures }) => {
          // Initialize pages with required fixtures
          // Load test data
          // Set up test context
      });
      
      test.afterEach(async ({ page }, testInfo) => {
          // Capture failure evidence
          // Clean up test data
      });
  });
  ```

- [ ] **Test Metadata & Organization**
  - [ ] Meaningful test names
  - [ ] Appropriate tags (@smoke, @regression, @critical)
  - [ ] Test categorization (epic, feature, story)
  - [ ] Priority/severity levels
  - [ ] Owner information

- [ ] **Test Implementation Best Practices**
  - [ ] **Use Test Steps**
    ```javascript
    await test.step('User login', async () => {
        await loginPage.enterCredentials(user);
        await loginPage.clickLogin();
    });
    ```

  - [ ] **Data-Driven Approach**
    ```javascript
    // Use test data fixtures
    const user = testData.factory.user.generate();
    const product = testData.static.products.premium[0];
    ```

  - [ ] **Proper Assertions**
    ```javascript
    // Include context in assertions
    expect(cartCount, 'Cart should contain 2 items').toBe(2);
    expect(price, `Price should be ${expected}`).toBe(expected);
    ```

  - [ ] **Error Handling**
    ```javascript
    try {
        await riskyOperation();
    } catch (error) {
        // Capture evidence
        await screenshot('error-state');
        throw new Error(`Operation failed: ${error.message}`);
    }
    ```

### 5. **Framework Feature Utilization** ⏱️ 15-20 mins

- [ ] **Core Features**
  - [ ] Logging for key actions
  - [ ] Screenshot capture at critical points
  - [ ] Performance metrics (if applicable)
  - [ ] Network mocking (if needed)
  - [ ] Visual testing (if relevant)

- [ ] **Reporting Enhancement**
  - [ ] Add meaningful descriptions
  - [ ] Attach relevant evidence
  - [ ] Include test data used
  - [ ] Add custom metrics/widgets

## ✅ Quality Assurance Phase

### 6. **Code Quality Checks** ⏱️ 20-30 mins

- [ ] **Stability Testing**
  - [ ] Run test 5+ times locally
  - [ ] Test in headed and headless modes
  - [ ] Verify in different browsers (if applicable)
  - [ ] Check for flakiness

- [ ] **Code Review Checklist**
  - [ ] **Maintainability**
    - [ ] No hardcoded values
    - [ ] Reusable methods
    - [ ] Clear variable names
    - [ ] Proper commenting for complex logic

  - [ ] **Performance**
    - [ ] No unnecessary waits
    - [ ] Efficient selectors
    - [ ] Optimized loops
    - [ ] Parallel execution compatible

  - [ ] **Best Practices**
    - [ ] DRY (Don't Repeat Yourself)
    - [ ] SOLID principles
    - [ ] Proper error messages
    - [ ] Resource cleanup

### 7. **Documentation** ⏱️ 10-15 mins

- [ ] **Code Documentation**
  ```javascript
  /**
   * Completes the checkout process with provided payment details
   * @param {Object} paymentData - Payment information
   * @param {boolean} saveCard - Whether to save card for future use
   * @returns {Promise<string>} Order confirmation number
   */
  async completeCheckout(paymentData, saveCard = false) {
      // Implementation
  }
  ```

- [ ] **Test Documentation**
  - [ ] Purpose and coverage
  - [ ] Prerequisites
  - [ ] Test data requirements
  - [ ] Known limitations

## 🚀 Deployment Phase

### 8. **Integration Checks** ⏱️ 15-20 mins

- [ ] **CI/CD Compatibility**
  - [ ] Appropriate test tags
  - [ ] Execution time considerations
  - [ ] Resource requirements
  - [ ] Environment dependencies

- [ ] **Test Suite Integration**
  - [ ] Added to appropriate test suites
  - [ ] Execution order considerations
  - [ ] Cleanup procedures
  - [ ] Reporting configuration

### 9. **Final Verification** ⏱️ 10 mins

- [ ] **Pre-Commit Checklist**
  - [ ] All tests passing
  - [ ] No console.log statements
  - [ ] Proper file naming
  - [ ] Updated relevant documentation
  - [ ] No sensitive data exposed

## 📊 Quick Reference Matrix

| Phase | Time | Key Focus | Output |
|-------|------|-----------|---------|
| Requirements | 10-15m | Understanding | Test scenarios |
| Discovery | 15-20m | Research | Reusable components |
| Page Objects | 30-45m | Implementation | Clean abstractions |
| Test Writing | 45-60m | Logic | Working tests |
| Features | 15-20m | Enhancement | Rich reporting |
| Quality | 20-30m | Validation | Stable tests |
| Documentation | 10-15m | Knowledge | Clear docs |
| Integration | 15-20m | Deployment | CI/CD ready |
| Verification | 10m | Final check | Production ready |

## 🎯 Success Criteria

Your test is ready when:
- ✅ Covers all identified scenarios
- ✅ Passes consistently (0% flakiness)
- ✅ Follows framework patterns
- ✅ Has proper error handling
- ✅ Includes meaningful reporting
- ✅ Is maintainable by others
- ✅ Executes within acceptable time
- ✅ Has clear documentation

## 🚨 Red Flags to Avoid

- ❌ Hardcoded waits or values
- ❌ Duplicate code/utilities
- ❌ Missing error handling
- ❌ No test data cleanup
- ❌ Assertions in page objects
- ❌ Overly complex logic
- ❌ Missing test steps
- ❌ No failure evidence capture

## 📚 Framework Adaptation Guide

This checklist can be adapted to any framework:

### **Playwright**
- Use `test.step()` for steps
- Leverage fixtures
- Use `page.waitForSelector()`

### **Cypress**
- Use `cy.` commands
- Custom commands for reusability
- Use `cy.intercept()` for mocking

### **Selenium/WebDriver**
- Use Page Factory pattern
- Explicit waits
- Take screenshots on failure

### **API Testing**
- Schema validation
- Response time checks
- Status code verification

## 🔄 Continuous Improvement

After each test development:
1. Update shared utilities
2. Document new patterns
3. Share learnings with team
4. Refactor if needed
5. Update this checklist!

---

**Remember**: Good tests are an investment in your project's future. Take time to do it right!