const { BasePage } = require('../common/BasePage');

/**
 * DynamicControlsPage for testing dynamic form controls
 * Tests checkbox removal/addition and input enable/disable functionality
 */
class DynamicControlsPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        this.selectors = {
            pageTitle: 'h4:has-text("Dynamic Controls")',
            
            // Checkbox section
            checkboxExample: '#checkbox-example',
            checkbox: '#checkbox input[type="checkbox"]',
            checkboxDiv: '#checkbox',
            removeAddButton: '#checkbox-example button',
            checkboxGoneMessage: '#checkbox-example #message',
            
            // Input section  
            inputExample: '#input-example',
            textInput: '#input-example input[type="text"]',
            enableDisableButton: '#input-example button',
            inputMessage: '#input-example #message',
            
            // Loading indicators
            checkboxLoading: '#checkbox-example #loading',
            inputLoading: '#input-example #loading'
        };
    }

    async verifyPageLoaded() {
        await this.ui.waitForElement(this.selectors.pageTitle);
        const title = await this.ui.getElementText(this.selectors.pageTitle);
        return title.includes('Dynamic Controls');
    }

    // Checkbox functionality
    async isCheckboxPresent() {
        return await this.ui.elementExists(this.selectors.checkbox);
    }

    async isCheckboxChecked() {
        if (await this.isCheckboxPresent()) {
            return await this.page.isChecked(this.selectors.checkbox);
        }
        return false;
    }

    async checkCheckbox() {
        if (await this.isCheckboxPresent()) {
            await this.page.check(this.selectors.checkbox);
        }
    }

    async uncheckCheckbox() {
        if (await this.isCheckboxPresent()) {
            await this.page.uncheck(this.selectors.checkbox);
        }
    }

    async clickRemoveAddButton() {
        await this.ui.clickElement(this.selectors.removeAddButton);
    }

    async waitForCheckboxOperation() {
        try {
            // Wait for loading to appear - use a shorter timeout and catch if it doesn't appear
            await this.ui.waitForElement(this.selectors.checkboxLoading, { timeout: 1000 });
            
            // Wait for loading to disappear
            await this.page.waitForSelector(this.selectors.checkboxLoading, { 
                state: 'hidden', 
                timeout: 10000 
            });
        } catch (error) {
            // If loading doesn't appear, wait for the message to appear instead
            await this.ui.waitForElement(this.selectors.checkboxGoneMessage, { timeout: 5000 });
        }
        
        // Additional wait to ensure operation is complete
        await this.page.waitForTimeout(500);
    }

    async removeCheckbox() {
        if (await this.isCheckboxPresent()) {
            await this.clickRemoveAddButton();
            
            // Wait for loading to complete or message to appear
            try {
                await this.page.waitForSelector(this.selectors.checkboxLoading, { timeout: 1000 });
                await this.page.waitForSelector(this.selectors.checkboxLoading, { state: 'hidden', timeout: 10000 });
            } catch {
                // If loading doesn't appear, just continue
            }
            
            // Wait for checkbox div to be removed
            await this.page.waitForSelector(this.selectors.checkboxDiv, { state: 'detached', timeout: 10000 });
            
            // Small delay to ensure operation completes
            await this.page.waitForTimeout(500);
            
            return {
                removed: !(await this.isCheckboxPresent()),
                message: await this.getCheckboxMessage()
            };
        }
        return { removed: false, message: 'Checkbox was not present' };
    }

    async addCheckbox() {
        if (!(await this.isCheckboxPresent())) {
            await this.clickRemoveAddButton();
            
            // Wait for loading to complete or message to appear
            try {
                await this.page.waitForSelector(this.selectors.checkboxLoading, { timeout: 1000 });
                await this.page.waitForSelector(this.selectors.checkboxLoading, { state: 'hidden', timeout: 10000 });
            } catch {
                // If loading doesn't appear, just continue
            }
            
            // Wait for checkbox div to appear
            await this.page.waitForSelector(this.selectors.checkboxDiv, { state: 'visible', timeout: 10000 });
            
            // Small delay to ensure operation completes
            await this.page.waitForTimeout(500);
            
            return {
                added: await this.isCheckboxPresent(),
                message: await this.getCheckboxMessage()
            };
        }
        return { added: false, message: 'Checkbox was already present' };
    }

    async getCheckboxMessage() {
        if (await this.ui.elementExists(this.selectors.checkboxGoneMessage)) {
            return await this.ui.getElementText(this.selectors.checkboxGoneMessage);
        }
        return null;
    }

    // Input functionality
    async isInputEnabled() {
        if (await this.ui.elementExists(this.selectors.textInput)) {
            return await this.page.isEnabled(this.selectors.textInput);
        }
        return false;
    }

    async getInputValue() {
        if (await this.ui.elementExists(this.selectors.textInput)) {
            return await this.page.inputValue(this.selectors.textInput);
        }
        return '';
    }

    async typeInInput(text) {
        if (await this.isInputEnabled()) {
            await this.ui.fillInput(this.selectors.textInput, text);
        }
    }

    async clickEnableDisableButton() {
        await this.ui.clickElement(this.selectors.enableDisableButton);
    }

    async waitForInputOperation() {
        try {
            // Wait for loading to appear - use a shorter timeout and catch if it doesn't appear
            await this.ui.waitForElement(this.selectors.inputLoading, { timeout: 1000 });
            
            // Wait for loading to disappear
            await this.page.waitForSelector(this.selectors.inputLoading, { 
                state: 'hidden', 
                timeout: 10000 
            });
        } catch (error) {
            // If loading doesn't appear, wait for the message to appear instead
            await this.ui.waitForElement(this.selectors.inputMessage, { timeout: 5000 });
        }
        
        // Additional wait to ensure operation is complete
        await this.page.waitForTimeout(500);
    }

    async enableInput() {
        if (!(await this.isInputEnabled())) {
            await this.clickEnableDisableButton();
            
            // Wait for loading to complete
            try {
                await this.page.waitForSelector(this.selectors.inputLoading, { timeout: 1000 });
                await this.page.waitForSelector(this.selectors.inputLoading, { state: 'hidden', timeout: 10000 });
            } catch {
                // If loading doesn't appear, just continue
            }
            
            // Wait for input to be enabled
            await this.page.waitForFunction(
                selector => document.querySelector(selector) && !document.querySelector(selector).disabled,
                this.selectors.textInput,
                { timeout: 10000 }
            );
            
            // Small delay to ensure operation completes
            await this.page.waitForTimeout(500);
            
            return {
                enabled: await this.isInputEnabled(),
                message: await this.getInputMessage()
            };
        }
        return { enabled: false, message: 'Input was already enabled' };
    }

    async disableInput() {
        if (await this.isInputEnabled()) {
            await this.clickEnableDisableButton();
            
            // Wait for loading to complete
            try {
                await this.page.waitForSelector(this.selectors.inputLoading, { timeout: 1000 });
                await this.page.waitForSelector(this.selectors.inputLoading, { state: 'hidden', timeout: 10000 });
            } catch {
                // If loading doesn't appear, just continue
            }
            
            // Wait for input to be disabled
            await this.page.waitForFunction(
                selector => document.querySelector(selector) && document.querySelector(selector).disabled,
                this.selectors.textInput,
                { timeout: 10000 }
            );
            
            // Small delay to ensure operation completes
            await this.page.waitForTimeout(500);
            
            return {
                disabled: !(await this.isInputEnabled()),
                message: await this.getInputMessage()
            };
        }
        return { disabled: false, message: 'Input was already disabled' };
    }

    async getInputMessage() {
        if (await this.ui.elementExists(this.selectors.inputMessage)) {
            return await this.ui.getElementText(this.selectors.inputMessage);
        }
        return null;
    }

    async getRemoveAddButtonText() {
        return await this.ui.getElementText(this.selectors.removeAddButton);
    }

    async getEnableDisableButtonText() {
        return await this.ui.getElementText(this.selectors.enableDisableButton);
    }
}

module.exports = { DynamicControlsPage };