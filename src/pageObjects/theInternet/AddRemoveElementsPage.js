const { BasePage } = require('../common/BasePage');

/**
 * AddRemoveElementsPage for testing dynamic element creation and removal
 * Tests adding and removing buttons dynamically
 */
class AddRemoveElementsPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        this.selectors = {
            pageTitle: 'h3',
            addButton: 'button[onclick="addElement()"]',
            deleteButtons: '.added-manually',
            elementsContainer: '#elements'
        };
    }

    async verifyPageLoaded() {
        await this.ui.waitForElement(this.selectors.pageTitle);
        const title = await this.ui.getElementText(this.selectors.pageTitle);
        return title.includes('Add/Remove Elements');
    }

    async clickAddElement() {
        await this.ui.clickElement(this.selectors.addButton);
    }

    async getDeleteButtonsCount() {
        const buttons = await this.page.locator(this.selectors.deleteButtons).all();
        return buttons.length;
    }

    async getAllDeleteButtons() {
        return await this.page.locator(this.selectors.deleteButtons).all();
    }

    async clickDeleteButton(index = 0) {
        const buttons = await this.getAllDeleteButtons();
        if (buttons.length > index) {
            await buttons[index].click();
            return true;
        }
        return false;
    }

    async clickLastDeleteButton() {
        const buttons = await this.getAllDeleteButtons();
        if (buttons.length > 0) {
            await buttons[buttons.length - 1].click();
            return true;
        }
        return false;
    }

    async clickFirstDeleteButton() {
        return await this.clickDeleteButton(0);
    }

    async addMultipleElements(count) {
        const results = [];
        for (let i = 0; i < count; i++) {
            const beforeCount = await this.getDeleteButtonsCount();
            await this.clickAddElement();
            
            // Small wait to ensure element is added
            await this.page.waitForTimeout(100);
            
            const afterCount = await this.getDeleteButtonsCount();
            results.push({
                iteration: i + 1,
                beforeCount,
                afterCount,
                added: afterCount > beforeCount
            });
        }
        return results;
    }

    async removeMultipleElements(count) {
        const results = [];
        for (let i = 0; i < count; i++) {
            const beforeCount = await this.getDeleteButtonsCount();
            
            if (beforeCount === 0) {
                results.push({
                    iteration: i + 1,
                    beforeCount,
                    afterCount: 0,
                    removed: false,
                    reason: 'No elements to remove'
                });
                break;
            }
            
            const deleted = await this.clickFirstDeleteButton();
            
            // Small wait to ensure element is removed
            await this.page.waitForTimeout(100);
            
            const afterCount = await this.getDeleteButtonsCount();
            results.push({
                iteration: i + 1,
                beforeCount,
                afterCount,
                removed: deleted && afterCount < beforeCount
            });
        }
        return results;
    }

    async removeAllElements() {
        const initialCount = await this.getDeleteButtonsCount();
        const results = await this.removeMultipleElements(initialCount);
        const finalCount = await this.getDeleteButtonsCount();
        
        return {
            initialCount,
            finalCount,
            allRemoved: finalCount === 0,
            results
        };
    }

    async addAndVerifyElement() {
        const beforeCount = await this.getDeleteButtonsCount();
        await this.clickAddElement();
        
        // Wait for element to be added
        await this.page.waitForTimeout(200);
        
        const afterCount = await this.getDeleteButtonsCount();
        
        return {
            beforeCount,
            afterCount,
            elementAdded: afterCount === beforeCount + 1,
            difference: afterCount - beforeCount
        };
    }

    async removeAndVerifyElement() {
        const beforeCount = await this.getDeleteButtonsCount();
        
        if (beforeCount === 0) {
            return {
                beforeCount: 0,
                afterCount: 0,
                elementRemoved: false,
                reason: 'No elements to remove'
            };
        }
        
        const deleted = await this.clickFirstDeleteButton();
        
        // Wait for element to be removed
        await this.page.waitForTimeout(200);
        
        const afterCount = await this.getDeleteButtonsCount();
        
        return {
            beforeCount,
            afterCount,
            elementRemoved: deleted && afterCount === beforeCount - 1,
            difference: beforeCount - afterCount
        };
    }

    async performAddRemoveCycle(cycles = 3) {
        const results = [];
        
        for (let i = 0; i < cycles; i++) {
            // Add element
            const addResult = await this.addAndVerifyElement();
            
            // Remove element
            const removeResult = await this.removeAndVerifyElement();
            
            results.push({
                cycle: i + 1,
                add: addResult,
                remove: removeResult,
                cycleSuccessful: addResult.elementAdded && removeResult.elementRemoved
            });
        }
        
        return {
            totalCycles: cycles,
            results,
            allCyclesSuccessful: results.every(r => r.cycleSuccessful),
            finalElementCount: await this.getDeleteButtonsCount()
        };
    }

    async getAddButtonText() {
        return await this.ui.getElementText(this.selectors.addButton);
    }

    async getDeleteButtonsText() {
        const buttons = await this.getAllDeleteButtons();
        const texts = [];
        
        for (const button of buttons) {
            const text = await button.textContent();
            texts.push(text.trim());
        }
        
        return texts;
    }
}

module.exports = { AddRemoveElementsPage };