const { BasePage } = require('../common/BasePage');
const { DropdownSelectors } = require('./selectors/DropdownSelectors');

/**
 * DropdownPage with separated selectors - Better for large applications
 * Demonstrates clean separation of selectors and page logic
 */
class DropdownPageWithSelectors extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        this.selectors = DropdownSelectors; // Import selectors
    }

    async verifyPageLoaded() {
        await this.ui.waitForElement(this.selectors.PAGE.title);
        const title = await this.ui.getElementText(this.selectors.PAGE.title);
        return title.includes('Dropdown');
    }

    async isDropdownEnabled() {
        return await this.page.isEnabled(this.selectors.DROPDOWN.container);
    }

    async isDropdownVisible() {
        return await this.page.isVisible(this.selectors.DROPDOWN.container);
    }

    async getSelectedOption() {
        const selectedOption = await this.page.locator(this.selectors.DROPDOWN.selectedOption);
        if (await selectedOption.count() > 0) {
            return await selectedOption.textContent();
        }
        return null;
    }

    async getAllOptions() {
        const options = await this.page.locator(this.selectors.DROPDOWN.allOptions).allTextContents();
        return options.filter(opt => opt.trim() !== '');
    }

    async selectOption(optionText) {
        try {
            await this.page.selectOption(this.selectors.DROPDOWN.container, { label: optionText });
            return true;
        } catch (error) {
            // Option doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    async selectOptionByValue(value) {
        try {
            await this.page.selectOption(this.selectors.DROPDOWN.container, { value: value });
            return true;
        } catch (error) {
            // Value doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    async selectOptionByIndex(index) {
        try {
            await this.page.selectOption(this.selectors.DROPDOWN.container, { index: index });
            return true;
        } catch (error) {
            // Index doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    // Advanced methods using dynamic selectors
    async selectOptionContaining(partialText) {
        try {
            const selector = this.selectors.optionContaining(partialText);
            await this.ui.clickElement(selector);
            return true;
        } catch (error) {
            // Partial text doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    async selectOptionAtPosition(index) {
        try {
            const selector = this.selectors.optionAt(index);
            await this.ui.clickElement(selector);
            return true;
        } catch (error) {
            // Index doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    // Accessibility testing methods
    async verifyAccessibilitySupport() {
        const hasLabel = await this.ui.elementExists(this.selectors.ACCESSIBILITY.label);
        const hasAriaExpanded = await this.ui.elementExists(this.selectors.ACCESSIBILITY.ariaExpanded);
        
        return {
            hasLabel,
            hasAriaExpanded,
            isAccessible: hasLabel || hasAriaExpanded
        };
    }
}

module.exports = { DropdownPageWithSelectors };