# 🚀 Quick Start Test Development Checklist

## 📋 For Your Test Case: Dropdown Selection Flow

**Test Requirements:**
1. Navigate to 'https://the-internet.herokuapp.com'
2. Verify home page is visible
3. Click 'Dropdown' link
4. Verify dropdown page is loaded
5. Get all available options
6. Select 'Option 1' and verify selection
7. Select 'Option 2' and verify selection
8. Select option by value and verify
9. Test invalid selection handling

### ✅ Step-by-Step Implementation Checklist

#### 1️⃣ **Pre-Development Check** (5 mins)
```bash
# Check for existing dropdown tests
grep -r "dropdown" tests/
grep -r "select" tests/

# Check for existing page objects
ls src/pageObjects/theInternet/ | grep -i dropdown
ls src/pageObjects/theInternet/ | grep -i home

# Check test data
ls test-data/theInternet/
```

#### 2️⃣ **Page Objects Needed** (20 mins)

**Check/Create these page objects:**

```javascript
// src/pageObjects/theInternet/HomePage.js (EXISTING)
// Needs these methods:
- navigateToHome()
- navigateToDropdown()
- verifyHomePageLoaded()

// src/pageObjects/theInternet/DropdownPage.js (NEW)
class DropdownPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        this.selectors = {
            pageTitle: 'h3:has-text("Dropdown List")',
            dropdown: '#dropdown',
            selectedOption: '#dropdown option:checked'
        };
    }
    
    async verifyPageLoaded() {
        await this.ui.waitForElement(this.selectors.pageTitle);
        const title = await this.ui.getElementText(this.selectors.pageTitle);
        return title.includes('Dropdown');
    }

    async isDropdownEnabled() {
        return await this.page.isEnabled(this.selectors.dropdown);
    }

    async getSelectedOption() {
        const selectedOption = await this.page.locator(this.selectors.selectedOption);
        if (await selectedOption.count() > 0) {
            return await selectedOption.textContent();
        }
        return null;
    }

    async getAllOptions() {
        const options = await this.page.locator(`${this.selectors.dropdown} option`).allTextContents();
        return options.filter(opt => opt.trim() !== '');
    }

    async selectOption(optionText) {
        try {
            await this.page.selectOption(this.selectors.dropdown, { label: optionText });
            return true;
        } catch (error) {
            this.logger.warn(`Failed to select option: ${optionText}`);
            return false;
        }
    }

    async selectOptionByValue(value) {
        try {
            await this.page.selectOption(this.selectors.dropdown, { value: value });
            return true;
        } catch (error) {
            this.logger.warn(`Failed to select option by value: ${value}`);
            return false;
        }
    }
}
```

#### 3️⃣ **Test Implementation** (30 mins)

```javascript
// tests/ui/interactions/dropdownFlow.spec.js

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { DropdownPage } = require('../../../src/pageObjects/theInternet/DropdownPage');

test.describe('@smoke @interactions Dropdown Tests', () => {
    let homePage;
    let dropdownPage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        dropdownPage = new DropdownPage(page, config);
        
        logger.info('Setting up Dropdown test');
        await homePage.navigateToHome();
        
        // Navigate to Dropdown page
        await homePage.navigateToDropdown();
        
        // Verify page loaded
        const pageLoaded = await dropdownPage.verifyPageLoaded();
        expect(pageLoaded, 'Dropdown page should load').toBe(true);
        
        logger.info('Dropdown page loaded successfully');
    });

    test('@smoke Dropdown Selection Flow', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dropdown Controls');
        allure.story('Dropdown Selection');
        allure.severity('critical');

        await allure.step('Verify initial dropdown state', async () => {
            const defaultOption = await dropdownPage.getSelectedOption();
            expect(defaultOption).toBe('Please select an option');
            
            const isEnabled = await dropdownPage.isDropdownEnabled();
            expect(isEnabled, 'Dropdown should be enabled').toBe(true);
            
            logger.info('Initial dropdown state verified');
            allure.parameter('Default Option', defaultOption);
        });

        await allure.step('Get all available options', async () => {
            const options = await dropdownPage.getAllOptions();
            expect(options.length).toBeGreaterThan(0);
            
            logger.info(`Found ${options.length} options in dropdown`);
            allure.parameter('Available Options', options.join(', '));
        });

        await allure.step('Select Option 1', async () => {
            await dropdownPage.selectOption('Option 1');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 1');
            
            allure.parameter('Selected', 'Option 1');
            logger.info('Successfully selected Option 1');
        });

        await allure.step('Select Option 2', async () => {
            await dropdownPage.selectOption('Option 2');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 2');
            
            allure.parameter('Selected', 'Option 2');
            logger.info('Successfully selected Option 2');
        });

        await allure.step('Select option by value', async () => {
            await dropdownPage.selectOptionByValue('1');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 1');
            
            allure.parameter('Selected by Value', '1');
            logger.info('Successfully selected option by value');
        });

        await allure.step('Test invalid selection handling', async () => {
            const currentSelection = await dropdownPage.getSelectedOption();
            
            // Try to select non-existent option
            const result = await dropdownPage.selectOption('Invalid Option');
            expect(result).toBe(false);
            
            // Verify selection hasn't changed
            const afterSelection = await dropdownPage.getSelectedOption();
            expect(afterSelection).toBe(currentSelection);
            
            logger.info('Invalid selection handled correctly');
        });
    });
});
```

#### 4️⃣ **Run & Verify** (10 mins)

```bash
# Run the test
npm test -- tests/ui/interactions/dropdownFlow.spec.js --headed

# Run with debugging
PWDEBUG=1 npm test -- tests/ui/interactions/dropdownFlow.spec.js

# Run smoke tests only
npm test -- --grep "@smoke.*Dropdown"

# Generate reports
npm run allure:open
```

## 🎯 Team Guidelines Summary

### **MUST DO:**
1. ✅ Check for existing code before creating new
2. ✅ Use framework utilities (this.ui, this.navigation)
3. ✅ Follow naming conventions
4. ✅ Use test.step() for each action
5. ✅ Add proper Allure metadata
6. ✅ Handle config properly (pass to page objects)

### **DON'T DO:**
1. ❌ Create duplicate methods
2. ❌ Use hardcoded waits
3. ❌ Put assertions in page objects
4. ❌ Skip error handling
5. ❌ Ignore existing patterns

### **File Structure:**
```
✅ Page Object: src/pageObjects/theInternet/DropdownPage.js
✅ Test File: tests/ui/interactions/dropdownFlow.spec.js
✅ Home Page: src/pageObjects/theInternet/HomePage.js (existing)
```

### **Quick Commands:**
```bash
# Search for existing code
grep -r "methodName" src/

# Find page objects
find src/pageObjects -name "*.js" | grep -i dropdown

# Run specific test
npm test -- tests/ui/interactions/dropdownFlow.spec.js

# Debug mode
PWDEBUG=1 npm test -- tests/ui/interactions/dropdownFlow.spec.js

# Run all smoke tests
npm test -- --grep "@smoke"
```

## 📚 Resources
- Full guide: `/docs/test-creation-guide.md`
- Working examples: `/tests/ui/interactions/dropdownFlow.spec.js`
- Hover examples: `/tests/ui/interactions/hoverFlow.spec.js`
- Authentication examples: `/tests/ui/authentication/loginFlow.spec.js`
- Base classes: `/src/pageObjects/common/BasePage.js`