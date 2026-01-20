const { BasePage } = require('./BasePage');
const { loadConfig, logger } = require('@your-company/playwright-framework');

class NavigationPage extends BasePage {
    constructor(page) {
        super(page);
        this.baseURL = loadConfig().baseURL;
    }

    /**
     * Navigate to a specific path, relative to the base URL.
     * @param {string} path - Path to append to the base URL
     */
    async navigateTo(path = '') {
        const url = new URL(path, this.baseURL).toString();
        logger.info(`Navigating to: ${url}`);
        await this.ui.navigateTo(url);
        await this.waitForPageLoad();
    }

    /**
     * Navigate and wait for specific element
     * @param {string} path - Path to navigate to
     * @param {string} selector - Element to wait for after navigation
     */
    async navigateAndWaitFor(path, selector) {
        await this.navigateTo(path);
        await this.waitForElement(selector);
    }

    /**
     * Get current path (without base URL)
     */
    async getCurrentPath() {
        const currentUrl = await this.getCurrentUrl();
        const url = new URL(currentUrl);
        return url.pathname + url.search + url.hash;
    }

    /**
     * Check if current URL matches expected path
     * @param {string} expectedPath - Expected path
     */
    async isOnPath(expectedPath) {
        const currentPath = await this.getCurrentPath();
        return currentPath === expectedPath;
    }

    /**
     * Wait for URL to contain specific text
     * @param {string} urlPart - Part of URL to wait for
     * @param {Object} options - Wait options
     */
    async waitForUrlContains(urlPart, options = {}) {
        const { timeout = this.timeout } = options;
        await this.page.waitForURL(`**/*${urlPart}*`, { timeout });
    }

    /**
     * Navigate to home page
     */
    async navigateToHome() {
        await this.navigateTo('/');
    }
}

module.exports = { NavigationPage };
