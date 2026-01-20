const { logger } = require('./logger');

/**
 * Comprehensive UI Interactions for Playwright
 * Contains all common UI interaction functions in one place
 */
class UIInteractions {
    constructor(page) {
        this.page = page;
        this.timeout = 30000; // Default timeout
    }

    // ============================================
    // BASIC ELEMENT INTERACTIONS
    // ============================================

    /**
     * Click element
     * @param {string} selector - Element selector
     * @param {Object} options - Click options
     */
    async clickElement(selector, options = {}) {
        logger.info(`Clicking element: ${selector}`);
        await this.page.click(selector, options);
    }

    /**
     * Fill input field
     * @param {string} selector - Input selector
     * @param {string} value - Value to fill
     * @param {Object} options - Fill options
     */
    async fillInput(selector, value, options = {}) {
        logger.info(`Filling input ${selector} with value`);
        await this.page.fill(selector, value, options);
    }

    /**
     * Get element text
     * @param {string} selector - Element selector
     */
    async getElementText(selector) {
        return await this.page.textContent(selector);
    }

    /**
     * Get element attribute
     * @param {string} selector - Element selector
     * @param {string} attribute - Attribute name
     */
    async getElementAttribute(selector, attribute) {
        return await this.page.getAttribute(selector, attribute);
    }

    /**
     * Check if element is visible
     * @param {string} selector - Element selector
     */
    async isElementVisible(selector) {
        return await this.page.isVisible(selector);
    }

    /**
     * Check if element is enabled
     * @param {string} selector - Element selector
     */
    async isElementEnabled(selector) {
        return await this.page.isEnabled(selector);
    }

    /**
     * Hover over element
     * @param {string} selector - Element selector
     */
    async hoverElement(selector) {
        logger.info(`Hovering over element: ${selector}`);
        await this.page.hover(selector);
    }

    /**
     * Double click element
     * @param {string} selector - Element selector
     */
    async doubleClickElement(selector) {
        logger.info(`Double clicking element: ${selector}`);
        await this.page.dblclick(selector);
    }

    /**
     * Right click element
     * @param {string} selector - Element selector
     */
    async rightClickElement(selector) {
        logger.info(`Right clicking element: ${selector}`);
        await this.page.click(selector, { button: 'right' });
    }

    /**
     * Focus element
     * @param {string} selector - Element selector
     */
    async focusElement(selector) {
        logger.info(`Focusing element: ${selector}`);
        await this.page.focus(selector);
    }

    /**
     * Get element count
     * @param {string} selector - Element selector
     */
    async getElementCount(selector) {
        return await this.page.locator(selector).count();
    }

    // ============================================
    // FORM INTERACTIONS
    // ============================================

    /**
     * Select option from dropdown
     * @param {string} selector - Select element selector
     * @param {string|Object} values - Value(s) to select
     */
    async selectOption(selector, values) {
        logger.info(`Selecting option in ${selector}`);
        await this.page.selectOption(selector, values);
    }

    /**
     * Check checkbox
     * @param {string} selector - Checkbox selector
     */
    async checkCheckbox(selector) {
        logger.info(`Checking checkbox: ${selector}`);
        await this.page.check(selector);
    }

    /**
     * Uncheck checkbox
     * @param {string} selector - Checkbox selector
     */
    async uncheckCheckbox(selector) {
        logger.info(`Unchecking checkbox: ${selector}`);
        await this.page.uncheck(selector);
    }

    /**
     * Upload file
     * @param {string} selector - File input selector
     * @param {string|Array<string>} files - File path(s)
     */
    async uploadFile(selector, files) {
        logger.info(`Uploading file(s) to ${selector}`);
        await this.page.setInputFiles(selector, files);
    }

    // ============================================
    // WAITING UTILITIES
    // ============================================

    /**
     * Wait for element to be visible and return it
     * @param {string} selector - Element selector
     * @param {Object} options - Wait options
     */
    async waitForElement(selector, options = {}) {
        const { timeout = this.timeout, state = 'visible' } = options;
        logger.info(`Waiting for element: ${selector}`);
        const element = this.page.locator(selector);
        await element.waitFor({ state, timeout });
        return element;
    }

    /**
     * Wait for multiple elements to be visible
     * @param {Array<string>} selectors - Array of selectors
     * @param {Object} options - Wait options
     */
    async waitForElements(selectors, options = {}) {
        const elements = await Promise.all(
            selectors.map(selector => this.waitForElement(selector, options))
        );
        return elements;
    }

    /**
     * Check if element exists on the page
     * @param {string} selector - Element selector
     * @param {Object} options - Check options
     */
    async elementExists(selector, options = {}) {
        const { timeout = 5000 } = options;
        try {
            await this.page.locator(selector).waitFor({ state: 'attached', timeout });
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Wait for page to be fully loaded
     * @param {Object} options - Loading options
     * @param {string} options.state - Load state to wait for (load, domcontentloaded, networkidle)
     * @param {number} options.timeout - Maximum time to wait
     */
    async waitForPageLoad(options = {}) {
        const { state = 'networkidle', timeout = this.timeout } = options;
        logger.info(`Waiting for page to reach ${state} state`);
        await this.page.waitForLoadState(state, { timeout });
    }

    /**
     * Wait for network to be idle
     * @param {Object} options - Network idle options
     */
    async waitForNetworkIdle(options = {}) {
        const { timeout = this.timeout } = options;
        logger.info('Waiting for network to be idle');
        await this.page.waitForLoadState('networkidle', { timeout });
    }

    /**
     * Wait for a specific amount of time (use sparingly)
     * @param {number} ms - Milliseconds to wait
     */
    async wait(ms) {
        logger.warn(`Using hard wait for ${ms}ms - consider using proper wait conditions`);
        await this.page.waitForTimeout(ms);
    }

    // ============================================
    // PAGE NAVIGATION
    // ============================================

    /**
     * Get current page URL
     */
    async getCurrentUrl() {
        return this.page.url();
    }

    /**
     * Get page title
     */
    async getPageTitle() {
        return this.page.title();
    }

    /**
     * Reload the current page
     * @param {Object} options - Reload options
     */
    async reload(options = {}) {
        logger.info('Reloading page');
        await this.page.reload(options);
        await this.waitForPageLoad();
    }

    /**
     * Navigate to previous page in history
     */
    async goBack() {
        logger.info('Navigating back');
        await this.page.goBack();
        await this.waitForPageLoad();
    }

    /**
     * Navigate to next page in history
     */
    async goForward() {
        logger.info('Navigating forward');
        await this.page.goForward();
        await this.waitForPageLoad();
    }

    // ============================================
    // SCROLLING UTILITIES
    // ============================================

    /**
     * Scroll to element
     * @param {string} selector - Element selector
     */
    async scrollToElement(selector) {
        logger.info(`Scrolling to element: ${selector}`);
        await this.page.locator(selector).scrollIntoViewIfNeeded();
    }

    /**
     * Scroll to top of page
     */
    async scrollToTop() {
        await this.page.evaluate(() => window.scrollTo(0, 0));
    }

    /**
     * Scroll to bottom of page
     */
    async scrollToBottom() {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    }

    // ============================================
    // SCREENSHOT UTILITIES
    // ============================================

    /**
     * Take a screenshot with automatic naming
     * @param {string} name - Screenshot name (timestamp will be prepended)
     * @param {Object} options - Playwright screenshot options
     */
    async takeScreenshot(name, options = {}) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `${timestamp}_${name}.png`;
        logger.info(`Taking screenshot: ${fileName}`);
        
        const screenshotOptions = {
            path: `artifacts/playwright/screenshots/${fileName}`,
            fullPage: false,
            ...options
        };
        
        await this.page.screenshot(screenshotOptions);
        return fileName;
    }

    // ============================================
    // KEYBOARD UTILITIES
    // ============================================

    /**
     * Press keyboard key
     * @param {string} key - Key to press
     */
    async pressKey(key) {
        await this.page.keyboard.press(key);
    }

    /**
     * Type text with realistic typing speed
     * @param {string} text - Text to type
     * @param {Object} options - Typing options
     */
    async typeText(text, options = {}) {
        const { delay = 50 } = options;
        await this.page.keyboard.type(text, { delay });
    }

    // ============================================
    // STORAGE UTILITIES
    // ============================================

    /**
     * Get all cookies
     */
    async getCookies() {
        return await this.page.context().cookies();
    }

    /**
     * Set cookies
     * @param {Array} cookies - Array of cookie objects
     */
    async setCookies(cookies) {
        await this.page.context().addCookies(cookies);
    }

    /**
     * Clear all cookies
     */
    async clearCookies() {
        await this.page.context().clearCookies();
    }

    /**
     * Get local storage item
     * @param {string} key - Storage key
     */
    async getLocalStorageItem(key) {
        return await this.page.evaluate(key => localStorage.getItem(key), key);
    }

    /**
     * Set local storage item
     * @param {string} key - Storage key
     * @param {string} value - Storage value
     */
    async setLocalStorageItem(key, value) {
        await this.page.evaluate(([key, value]) => {
            localStorage.setItem(key, value);
        }, [key, value]);
    }

    /**
     * Clear local storage
     */
    async clearLocalStorage() {
        await this.page.evaluate(() => localStorage.clear());
    }

    // ============================================
    // VIEWPORT UTILITIES
    // ============================================

    /**
     * Get viewport size
     */
    async getViewportSize() {
        return this.page.viewportSize();
    }

    /**
     * Set viewport size
     * @param {Object} size - Viewport size object with width and height
     */
    async setViewportSize(size) {
        await this.page.setViewportSize(size);
    }

    /**
     * Check if page is mobile
     */
    isMobile() {
        const viewport = this.page.viewportSize();
        return viewport && viewport.width < 768;
    }

    // ============================================
    // DIALOG UTILITIES
    // ============================================

    /**
     * Handle JavaScript dialogs (alerts, confirms, prompts)
     * @param {Function} handler - Function to handle the dialog
     */
    async handleDialog(handler) {
        this.page.once('dialog', async dialog => {
            logger.info(`Handling ${dialog.type()} dialog: ${dialog.message()}`);
            await handler(dialog);
        });
    }

    // ============================================
    // GENERAL UTILITIES
    // ============================================

    /**
     * Execute JavaScript in the page context
     * @param {Function|string} pageFunction - Function to execute
     * @param {*} args - Arguments to pass to the function
     */
    async evaluate(pageFunction, ...args) {
        return await this.page.evaluate(pageFunction, ...args);
    }

    /**
     * Get all text content from page
     */
    async getPageText() {
        return await this.page.textContent('body');
    }

    // ============================================
    // LOCATOR-BASED METHODS (for compatibility with existing code)
    // ============================================

    /**
     * Click on a Playwright Locator
     * @param {Locator} target - Playwright Locator
     */
    async click(target) {
        logger.info(`Clicking on Locator: ${target}`);
        await target.waitFor({ state: 'attached' });
        await target.click();
    }

    /**
     * Fill input field using locator
     * @param {Locator} target - Input field Locator
     * @param {string} value - Value to input
     */
    async fill(target, value) {
        logger.info(`Filling input at Locator: ${target} with value: ${value}`);
        await target.waitFor({ state: 'attached' });
        await target.fill(value);
    }

    /**
     * Get text content of a Playwright Locator
     * @param {Locator} target - Playwright Locator
     * @returns The text content of the Locator, or null if not found
     */
    async getText(target) {
        logger.info(`Fetching text content from Locator: ${target}`);
        await target.waitFor({ state: 'visible' });
        return target.textContent();
    }

    /**
     * Hover over a Playwright Locator
     * @param {Locator} target - Locator of the element to hover
     */
    async hover(target) {
        logger.info(`Hovering over Locator: ${target}`);
        await target.waitFor({ state: 'visible' });
        await target.hover();
    }
}

module.exports = { UIInteractions };