const { UIInteractions } = require('../../../packages/playwright-framework/src/utils/ui-interactions');
const { NavigationUtils } = require('../../../packages/playwright-framework/src/utils/navigation-utils');

/**
 * Base Page class that all page objects should extend.
 * Provides access to UI utilities for page objects.
 * 
 * This is a minimal base class - actual page-specific logic should be in child classes.
 */
class BasePage {
    constructor(page) {
        this.page = page;
        // Provide access to utilities
        this.ui = new UIInteractions(page);
        this.navigation = new NavigationUtils(page);
    }
}

module.exports = { BasePage };