const { BasePage } = require('../common/BasePage');

/**
 * DropdownPage for testing dropdown selection functionality
 * Tests dropdown option selection and state verification
 */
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

    async isDropdownVisible() {
        return await this.page.isVisible(this.selectors.dropdown);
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
            await this.page.selectOption(this.selectors.dropdown, { label: optionText }, { timeout: 5000 });
            return true;
        } catch (error) {
            // Option doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    async selectOptionByValue(value) {
        try {
            await this.page.selectOption(this.selectors.dropdown, { value: value }, { timeout: 5000 });
            return true;
        } catch (error) {
            // Value doesn't exist - return false for invalid selection testing
            return false;
        }
    }

    async selectOptionByIndex(index) {
        try {
            await this.page.selectOption(this.selectors.dropdown, { index: index }, { timeout: 5000 });
            return true;
        } catch (error) {
            // Index doesn't exist - return false for invalid selection testing
            return false;
        }
    }
}

module.exports = { DropdownPage };